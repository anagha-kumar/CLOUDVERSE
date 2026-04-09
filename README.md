# 🚀 CloudVerse Base Template (AWS Serverless)

This repository contains a **ready-to-deploy serverless architecture** built using AWS.  
It is designed for **fast setup, team collaboration, and rapid deployment** during competitions.

---

# 🧠 Architecture Overview

- API Layer → Amazon API Gateway  
- Compute → AWS Lambda  
- Database → DynamoDB  
- Frontend → S3 (static hosting)  
- Monitoring → CloudWatch  

---

# 📁 Project Structure
cloudverse-template/
├── backend/
│ ├── handler.js
│ ├── serverless.yml
│ ├── package.json
│
├── frontend/
│ ├── index.html
│
├── .gitignore
├── README.md


---

# ⚙️ Prerequisites

## Required for ALL members:
- Node.js (LTS)
- Git

## Required ONLY for Infra/Deployment person:
- AWS Account
- AWS CLI installed
- Serverless Framework installed

---

# 🔐 AWS Setup (Infra Person Only)

## 1. Configure AWS CLI

Enter:
- Access Key
- Secret Key
- Region → ap-south-1
- Output → json

---

## 2. Install Serverless
npm install -g serverless


---

# 🗄️ Database Setup (One-time)

Go to AWS → DynamoDB → Create Table:

- Table name: `CloudVerseTable`
- Partition key: `id` (String)

---

# 📦 Backend Setup
cd backend
npm install


---

# 🚀 Deploy Backend

You will get API endpoints like:

- GET /hello  
- POST /submit  
- GET /getAll  
- GET /fail  

---

# 🧪 API Usage

## 1. Submit Data

POST `/submit`

Body:
{
"name": "test",
"value": 123
}


---

## 2. Get All Data

GET `/getAll`

---

## 3. Health Check

GET `/hello`

---

## 4. Failure Simulation

GET `/fail`

---

# 💻 Frontend Setup (Optional)

Open `frontend/index.html` and replace:
const API = "YOUR_API_URL"


Then open the file in browser OR deploy to S3.

---

# 👥 Team Workflow (IMPORTANT)

## Roles

### 👤 Infra (1 person ONLY)
- Runs deployment
- Handles AWS
- Fixes infra issues

### 👤 Backend
- Edits `handler.js`
- Implements logic

### 👤 Frontend
- Edits `frontend/index.html`
- Handles UI + demo

---

## 🔁 Workflow Loop

1. Backend/Frontend push code  
2. Infra pulls latest code  
3. Infra runs:

serverless deploy


---

# ❌ Rules (DO NOT BREAK)

- Do NOT push `node_modules/`
- Do NOT push `.serverless/`
- Do NOT use multiple AWS accounts
- Do NOT deploy from multiple machines

---

# 🧠 Key Features

- Serverless architecture (scalable)
- DynamoDB integration
- Failure simulation handling
- Clean deployment pipeline

---

# 🛠️ Troubleshooting

## 403 Forbidden
- Check API Gateway config
- Try:
serverless remove
serverless deploy


## 500 Error
- Check CloudWatch logs

## 502 Bad Gateway
- Ensure Lambda returns proper response (no unhandled throw)

---

# 🔥 Competition Strategy

- Deploy base system first (fast)
- Add logic second
- Add failure handling
- Then optimize + explain

---

# 🏁 Final Note

This template is designed for:
- Speed
- Reliability
- Clarity

Focus on **execution**, not perfection.