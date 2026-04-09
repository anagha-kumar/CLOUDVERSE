const AWS = require("aws-sdk");
const db = new AWS.DynamoDB.DocumentClient();

module.exports.hello = async () => {
  return {
    statusCode: 200,
    body: JSON.stringify({ message: "Working!" })
  };
};

module.exports.submit = async (event) => {
  try {
    const data = JSON.parse(event.body || "{}");

    const item = {
      id: Date.now().toString(),
      ...data
    };

    await db.put({
      TableName: "CloudVerseTable",
      Item: item
    }).promise();

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Stored successfully",
        data: item
      })
    };

  } catch (e) {
    console.error(e);

    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Handled error" })
    };
  }
};

module.exports.getAll = async () => {
  try {
    const result = await db.scan({
      TableName: "CloudVerseTable"
    }).promise();

    return {
      statusCode: 200,
      body: JSON.stringify(result.Items)
    };

  } catch (e) {
    console.error(e);

    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to fetch data" })
    };
  }
};

module.exports.failTest = async () => {
  try {
    if (Math.random() < 0.5) {
      throw new Error("Simulated failure");
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Success"
      })
    };

  } catch (e) {
    console.error("Simulated failure:", e.message);

    return {
      statusCode: 200,  
      body: JSON.stringify({
        message: "Failure handled gracefully"
      })
    };
  }
};

