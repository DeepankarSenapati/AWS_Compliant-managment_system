# VIT Complaint Management System

## 1) What this project does (in simple words)
Students can sign up and log in, submit complaints (like Hostel/Educational issues), and the system stores each complaint in a database and sends a notification to stakeholders. A unique complaint number is generated for tracking.

## 2) Why we used Cloud (AWS) and which services
- DynamoDB (NoSQL database): To store users and complaints with high availability, automatic scaling, and zero maintenance. Great for simple key-value access at any scale.
- SNS (Simple Notification Service): To send notifications (Email/SMS) whenever a new complaint is submitted. It’s reliable, cheap, and easy to integrate.
- S3 (Simple Storage Service) [optional in this version]: For file uploads/attachments if needed (images or documents). Durable, scalable object storage.
- IAM (Identity and Access Management): To securely control which parts of AWS our app can use (principle of least privilege).

These services give us: scalability, reliability, low ops overhead, and pay‑as‑you‑go cost.

## 3) High-level architecture
- Frontend: Static HTML/CSS pages (`index.html` for login, `signup.html` for registration, `complaint.html` for the complaint form).
- Backend: Node.js + Express (`app.js`) handling routes for signup, login (with sessions), and complaint submission.
- AWS integrations in backend using `aws-sdk`:
  - DynamoDB for `Users` and `Complaints` tables
  - SNS to publish a message on every new complaint
  - S3 example route for uploads

Flow:
1. User opens the site → logs in or signs up
2. On successful login, session is created and user is redirected to the complaint page
3. User submits a complaint → backend saves it to DynamoDB and publishes an SNS notification
4. Frontend shows the generated complaint number

## 4) Data model
- Users table (DynamoDB)
  - Partition key: `username` (String)
  - Fields: `username`, `password` (bcrypt hash), optional timestamps (can be extended)
- Complaints table (DynamoDB)
  - Partition key: `complaintNumber` (String, e.g., `C-<timestamp>`) 
  - Fields: `registrationId`, `type` (Hostel/Educational/Faculty/Other), `complaintText`, `createdAt`

## 5) Security choices
- Passwords hashed with `bcrypt` during signup, verified on login
- Session-based auth using `express-session` (cookie stored on the browser)
- IAM policy with minimum permissions:
  - `dynamodb:GetItem`, `dynamodb:PutItem` on `Users` and `Complaints`
  - `sns:Publish` to the chosen topic
  - `s3:PutObject` to a specific bucket (optional)
- Environment variables via `.env` (no secrets in code)

## 6) Key files in this repo
- `app.js`: Express server, routes, AWS integrations (DynamoDB, SNS, S3)
- `index.html`: Login page (POST `/login`)
- `signup.html`: Signup page (POST `/signup`)
- `complaint.html`: Auth-protected complaint submission page (POST `/submit-complaint` via fetch)
- `main.css`, `main2.css`, `theme.css`: UI styling
- `ARCHITECTURE.md`: Detailed architectural diagrams and notes
- `package.json`: Dependencies (`express`, `aws-sdk`, `bcrypt`, `express-session`, `dotenv`, etc.)

## 7) How the backend routes work
- `POST /signup`: Hashes password and saves the user to DynamoDB `Users`
- `POST /login`: Fetches user, verifies password, sets session, redirects to `/main`
- `GET /main`: Serves `complaint.html` only if the user is authenticated
- `POST /submit-complaint`: Saves a complaint to DynamoDB `Complaints`, publishes SNS notification, returns complaint number
- `POST /upload` (optional): Example showing how to upload to S3

## 8) How to run locally
Prereqs: Node.js 18+, AWS account, DynamoDB tables `Users` and `Complaints`, SNS topic (e.g., `Complaint`). Optional: S3 bucket for uploads.

1. Create `.env` in the project root with your values:
```
AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_KEY
AWS_REGION=ap-south-1
SESSION_SECRET=someStrongSecret
DDB_USERS_TABLE=Users
DDB_COMPLAINTS_TABLE=Complaints
SNS_TOPIC_ARN=arn:aws:sns:ap-south-1:YOUR_ACCOUNT_ID:Complaint
S3_BUCKET=complaint1
```
2. Install and run:
```
cd "C:\Users\deepa\OneDrive\Desktop\VIT-Complaint-Management-sys"
npm install
node app.js
```
3. Open `http://localhost:1337`
   - Sign up → Log in → Submit a complaint → Note the complaint number
4. Verify in AWS:
   - DynamoDB → Tables → `Complaints` → Items/Data Explorer → see your item
   - SNS → Topics → `Complaint` → Subscriptions must be Confirmed → check your email/SMS for the notification

## 9) Common pitfalls and fixes
- Nothing appears in DynamoDB: You’re likely in the wrong AWS region or account. Switch the AWS Console region to exactly what `.env` uses. Confirm table names match.
- “Missing credentials” error: Ensure `.env` exists in project root and the process is started with `node app.js` from that folder.
- No notification: Subscription not confirmed, wrong SNS topic ARN, wrong region, or missing `sns:Publish` permission.
- Login loops back: User not created in `Users`, or wrong password; re‑signup or check the table.

## 10) Why this design is good for Cloud Computing
- Fully managed services (DynamoDB, SNS, S3) reduce ops work and scale automatically
- Stateless app servers with session cookies make horizontal scaling simple
- Clear separation of concerns: frontend UI, backend routes, cloud services
- Secure by default patterns (hashed passwords, IAM least privilege, secrets in env)

## 11) Future improvements (easy next steps)
- Add “My complaints” page: query complaints by `registrationId`
- Add complaint status/priority and a simple admin dashboard
- OAuth/Cognito for managed authentication
- Store sessions in DynamoDB/Redis for multi‑instance scaling
- File attachments (S3) from the form with validation and size limits

This document explains what the system does, which AWS services it uses (and why), how the pieces talk to each other, and exactly how to run and verify it.