const AWS = require("aws-sdk");
const db = new AWS.DynamoDB.DocumentClient();
const sns = new AWS.SNS();

// 🔥 BLOOD COMPATIBILITY (MEDICALLY VALID)
const compatibility = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"]
};
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS"
};

// Distance scoring
const getDistanceScore = (distance) => {
  if (distance === "same") return 10;
  if (distance === "near") return 7;
  return 3;
};

// 🔹 ADD DONOR
module.exports.addDonor = async (event) => {
  const data = JSON.parse(event.body);

  const donor = {
    donorId: Date.now().toString(),
    donorType: data.donorType,
    consent: data.consent,
    organs: data.organs,
    bloodGroup: data.bloodGroup,
    timestamp: Date.now()
  };

  await db.put({
    TableName: "Donors",
    Item: donor
  }).promise();

  return {
    statusCode: 200,
    headers: {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*"
  },
    body: JSON.stringify(donor)
  };
};

// 🔹 ADD RECIPIENT
module.exports.addRecipient = async (event) => {
  const data = JSON.parse(event.body);

  const recipient = {
    recipientId: Date.now().toString(),
    organ: data.organ,
    bloodGroup: data.bloodGroup,
    urgency: data.urgency,
    waitingTime: data.waitingTime,
    survivalScore: data.survivalScore,
    distance: data.distance,
    status: "waiting"
  };

  await db.put({
    TableName: "Recipients",
    Item: recipient
  }).promise();

  return {
    statusCode: 200,
    headers: {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*"
  },
    body: JSON.stringify(recipient)
  };
};

// 🔹 GET RECIPIENTS
module.exports.getRecipients = async () => {
  const result = await db.scan({
    TableName: "Recipients"
  }).promise();

  return {
    statusCode: 200,
    headers: {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*"
  },
    body: JSON.stringify(result.Items)
  };
};

// 🔥 MAIN ALLOCATION LOGIC
module.exports.allocate = async (event) => {
  try {
    const { donorId } = JSON.parse(event.body);

    // 🔹 Get donor
    const donorRes = await db.get({
      TableName: "Donors",
      Key: { donorId }
    }).promise();

    const donor = donorRes.Item;

    if (!donor || donor.consent !== true) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Invalid donor" })
      };
    }

    let allocations = [];

    for (const organ of donor.organs) {

      // 🔹 Fetch recipients
      const res = await db.scan({
        TableName: "Recipients"
      }).promise();

      const validRecipients = res.Items.filter(r =>
        r.organ === organ &&
        r.status === "waiting" &&
        compatibility[r.bloodGroup] &&
        compatibility[r.bloodGroup].includes(donor.bloodGroup)
      );

      if (validRecipients.length === 0) continue;

      // 🔹 Scoring (safe)
      validRecipients.forEach(r => {
        const distanceScore = r.distance ? getDistanceScore(r.distance) : 5;

        r.score =
          (Number(r.urgency) * 0.5) +
          (Number(r.waitingTime) * 0.2) +
          (Number(r.survivalScore) * 0.2) +
          (distanceScore * 0.1);
      });

      // 🔹 Sort
      validRecipients.sort((a, b) => b.score - a.score);

      const selected = validRecipients[0];

      // 🔹 Allocation object
      const allocation = {
        allocationId: `${Date.now()}-${organ}`,
        donorId,
        recipientId: selected.recipientId,
        organ,
        timestamp: Date.now()
      };

      // 🔥 ATOMIC WRITE
      await db.put({
        TableName: "Allocations",
        Item: allocation,
        ConditionExpression: "attribute_not_exists(allocationId)"
      }).promise();

      // 🔹 Update recipient status
      await db.update({
        TableName: "Recipients",
        Key: { recipientId: selected.recipientId },
        UpdateExpression: "set #s = :s",
        ExpressionAttributeNames: { "#s": "status" },
        ExpressionAttributeValues: { ":s": "allocated" }
      }).promise();

      // 🔔 SNS (SAFE WRAPPER)
      let notificationSent = false;

try {
  await sns.publish({
    Message: `Organ ${organ} allocated to ${selected.recipientId}`,
    TopicArn: "arn:aws:sns:ap-south-1:420943511474:cloudverseSNS"
  }).promise();

  notificationSent = true;

} catch (snsError) {
  console.error("SNS failed:", snsError.message);
}

      allocations.push({
  ...allocation,
  notificationSent
});
    }

    return {
  statusCode: 200,
  headers: {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*"
  },
  body: JSON.stringify(allocations)
};

  } catch (e) {
    console.error("ALLOC ERROR:", e);

    return {
      statusCode: 500,
      headersheaders: {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*"
  },
      body: JSON.stringify({ error: e.message })
    };
  }
};