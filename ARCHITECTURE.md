# VIT Complaint Management System - Architecture Overview

## 🏗️ System Architecture Model

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                    CLIENT LAYER                                     │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐           │
│  │ index.html  │    │ signup.html │    │complaint.html│   │   CSS/JS    │           │
│  │  (Login)    │    │ (Register)  │    │ (Main App)  │    │   Files     │           │
│  └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘           │
│         │                   │                   │                   │               │
│         └───────────────────┼───────────────────┼───────────────────┘               │
│                             │                   │                                   │
└─────────────────────────────┼───────────────────┼───────────────────────────   ─────┘
                              │                   │
                              ▼                   ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                  PRESENTATION LAYER                                 │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                        Express.js Web Server                                │    │
│  │  ┌────────────  ─┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │    │
│  │  │   Routes      │  │ Middleware  │  │  Sessions   │  │   Static    │       │    │
│  │  │               │  │             │  │             │  │   Files     │       │    │
│  │  │ • GET /       │  │ • CORS      │  │ • User Auth │  │ • HTML      │       │    │
│  │  │ • POST /login │  │ • Body Parse│  │ • Session   │  │ • CSS       │       │    │
│  │  │ • POST /signup│  │ • JSON      │  │ • Cookies   │  │ • Images    │       │    │
│  │  │ • GET /main   │  │             │  │             │  │ • JS        │       │    │
│  │  │ • POST /submit│  │             │  │             │  │             │       │    │
│  │  │ • POST /upload│  │             │  │             │  │             │       │    │
│  │  └─────────────  ┘  └─────────────┘  └─────────────┘  └─────────────┘       │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                  BUSINESS LOGIC LAYER                               │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                           Application Services                              │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │    │   
│  │  │   Auth      │  │  Complaint  │  │ Notification│  │   File      │         │    │
│  │  │  Service    │  │   Service   │  │   Service   │  │  Service    │         │    │
│  │  │             │  │             │  │             │  │             │         │    │
│  │  │ • Signup    │  │ • Submit    │  │ • SNS       │  │ • Upload    │         │    │
│  │  │ • Login     │  │ • Generate  │  │ • Email     │  │ • S3        │         │    │
│  │  │ • Logout    │  │ • Validate  │  │ • SMS       │  │ • Download  │         │    │
│  │  │ • Session   │  │ • Track     │  │ • Push      │  │ • Delete    │         │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘         │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                   DATA ACCESS LAYER                                 │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                            AWS Cloud Services                               │    │
│  │  ┌─────────────┐  ┌─────────────   ┐  ┌───────────── ┐  ┌─────────────┐     │    │
│  │  │  DynamoDB   │  │     SNS        │  │     S3       │  │   IAM       │     │    │
│  │  │             │  │                │  │              │  │             │     │    │
│  │  │ • Users     │  │ • Topics       │  │ • Buckets    │  │ • Roles     │     │    │
│  │  │ • Complaints│  │ • Messages     │  │ • Files      │  │ • Policies  │     │    │
│  │  │ • Indexes   │  │ • Subscribers  │  │ • Permissions│  │ • Keys      │     │    │
│  │  │ • Queries   │  │ • Notifications│  │ • URLs       │  │ • Security  │     │    │
│  │  └─────────────┘  └─────────────   ┘  └───────────── ┘  └─────────────┘     │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

## 📊 Data Flow Architecture

```
┌─────────────┐    1. User Access    ┌─────────────┐    2. Authentication    ┌─────────────┐
│   Client    │ ──────────────────► │   Express   │ ──────────────────────► │  DynamoDB   │
│  Browser    │                     │   Server    │                         │   Users     │
└─────────────┘                     └─────────────┘                         └─────────────┘
       │                                   │                                        │
       │                                   │                                        │
       │ 3. Redirect to Main              │                                        │
       │    (if authenticated)            │                                        │
       │                                   │                                        │
       ▼                                   ▼                                        │
┌─────────────┐                     ┌─────────────┐                                │
│ Complaint   │                     │ Session     │                                │
│   Form      │                     │ Management  │                                │
└─────────────┘                     └─────────────┘                                │
       │                                   │                                        │
       │ 4. Submit Complaint              │                                        │
       │                                   │                                        │
       ▼                                   ▼                                        │
┌─────────────┐                     ┌─────────────┐    5. Store Data    ┌─────────────┐
│   Express   │ ──────────────────► │ Complaint   │ ──────────────────► │  DynamoDB   │
│   Server    │                     │  Service    │                     │ Complaints  │
└─────────────┘                     └─────────────┘                     └─────────────┘
       │                                   │                                        │
       │                                   │ 6. Send Notification                   │
       │                                   ▼                                        │
       │                            ┌─────────────┐                                │
       │                            │     SNS     │                                │
       │                            │  Service    │                                │
       │                            └─────────────┘                                │
       │                                   │                                        │
       │ 7. Return Response               │                                        │
       │    (Complaint Number)            │                                        │
       ▼                                   ▼                                        │
┌─────────────┐                     ┌─────────────┐                                │
│   Client    │                     │ Subscribers │                                │
│  Browser    │                     │ (Email/SMS) │                                │
└─────────────┘                     └─────────────┘                                │
```

## 🗄️ Database Schema Architecture

### DynamoDB Tables

#### Users Table
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Users Table                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  Primary Key: username (String)                                            │
│                                                                             │
│  ┌─────────────┬─────────────┬─────────────────────────────────────────────┐ │
│  │   Field     │    Type     │                Description                  │ │
│  ├─────────────┼─────────────┼─────────────────────────────────────────────┤ │
│  │ username    │   String    │ Unique user identifier (Primary Key)       │ │
│  │ password    │   String    │ Bcrypt hashed password                      │ │
│  │ createdAt   │   String    │ ISO timestamp of account creation          │ │
│  │ lastLogin   │   String    │ ISO timestamp of last login                │ │
│  │ status      │   String    │ Account status (active/inactive)           │ │
│  └─────────────┴─────────────┴─────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Complaints Table
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Complaints Table                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│  Primary Key: complaintNumber (String)                                     │
│  Sort Key: createdAt (String)                                              │
│                                                                             │
│  ┌─────────────┬─────────────┬─────────────────────────────────────────────┐ │
│  │   Field     │    Type     │                Description                  │ │
│  ├─────────────┼─────────────┼─────────────────────────────────────────────┤ │
│  │ complaintNumber│  String  │ Unique complaint ID (C-timestamp)          │ │
│  │ registrationId│  String   │ Student registration number                │ │
│  │ type         │   String   │ Complaint category (Hostel/Educational/etc)│ │
│  │ complaintText│   String   │ Detailed complaint description             │ │
│  │ createdAt    │   String   │ ISO timestamp of submission               │ │
│  │ status       │   String   │ Complaint status (pending/processing/resolved)│ │
│  │ assignedTo   │   String   │ Staff member assigned to handle           │ │
│  │ priority     │   String   │ Priority level (low/medium/high)          │ │
│  │ attachments  │   Array    │ Array of S3 file URLs                     │ │
│  └─────────────┴─────────────┴─────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Security Layers                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Client Security                              │   │
│  │  • HTTPS/TLS encryption                                            │   │
│  │  • Input validation                                                │   │
│  │  • XSS protection                                                  │   │
│  │  • CSRF tokens                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      Application Security                           │   │
│  │  • Session management                                              │   │
│  │  • Authentication middleware                                       │   │
│  │  • Password hashing (bcrypt)                                       │   │
│  │  • Input sanitization                                              │   │
│  │  • Rate limiting                                                   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Infrastructure Security                      │   │
│  │  • AWS IAM roles and policies                                      │   │
│  │  • VPC and security groups                                         │   │
│  │  • Encryption at rest (DynamoDB)                                   │   │
│  │  • Encryption in transit (HTTPS)                                   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 🔄 Component Interaction Model

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Component Interactions                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐ │
│  │   Frontend  │    │   Express   │    │   AWS SDK   │    │   AWS       │ │
│  │  Components │    │  Middleware │    │  Services   │    │  Services   │ │
│  └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘ │
│         │                   │                   │                   │     │
│         │ 1. HTTP Request   │                   │                   │     │
│         ├──────────────────►│                   │                   │     │
│         │                   │ 2. Process        │                   │     │
│         │                   ├──────────────────►│                   │     │
│         │                   │                   │ 3. AWS API Call   │     │
│         │                   │                   ├──────────────────►│     │
│         │                   │                   │                   │ 4.  │
│         │                   │                   │                   │ Process│
│         │                   │                   │ 5. Response       │     │
│         │                   │                   │◄──────────────────┤     │
│         │                   │ 6. HTTP Response  │                   │     │
│         │◄──────────────────┤                   │                   │     │
│         │                   │                   │                   │     │
└─────────┴───────────────────┴───────────────────┴───────────────────┴─────┘
```

## 📱 User Journey Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              User Journey Flow                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  1. User Access (/)                                                        │
│     ┌─────────────┐                                                        │
│     │ Login Page  │                                                        │
│     └─────────────┘                                                        │
│             │                                                               │
│             ▼                                                               │
│  2. Authentication                                                          │
│     ┌─────────────┐    ┌─────────────┐    ┌─────────────┐                  │
│     │   Login     │───►│   Validate  │───►│   Session   │                  │
│     │   Form      │    │ Credentials │    │   Create    │                  │
│     └─────────────┘    └─────────────┘    └─────────────┘                  │
│             │                                                               │
│             ▼                                                               │
│  3. Main Application (/main)                                                │
│     ┌─────────────┐                                                        │
│     │ Complaint   │                                                        │
│     │   Form      │                                                        │
│     └─────────────┘                                                        │
│             │                                                               │
│             ▼                                                               │
│  4. Submit Complaint                                                        │
│     ┌─────────────┐    ┌─────────────┐    ┌─────────────┐                  │
│     │   Form      │───►│   Validate  │───►│   Store     │                  │
│     │ Submission  │    │   Data      │    │   Data      │                  │
│     └─────────────┘    └─────────────┘    └─────────────┘                  │
│             │                                                               │
│             ▼                                                               │
│  5. Notification & Response                                                 │
│     ┌─────────────┐    ┌─────────────┐    ┌─────────────┐                  │
│     │   Send      │───►│   Display   │───►│   Success   │                  │
│     │ Notification│    │   Number    │    │   Message   │                  │
│     └─────────────┘    └─────────────┘    └─────────────┘                  │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Deployment Model                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Production Environment                       │   │
│  │                                                                     │   │
│  │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐            │   │
│  │  │   Load      │    │   Express   │    │   AWS       │            │   │
│  │  │ Balancer    │───►│   Server    │───►│  Services   │            │   │
│  │  │   (ALB)     │    │   Cluster   │    │             │            │   │
│  │  └─────────────┘    └─────────────┘    └─────────────┘            │   │
│  │                                                                     │   │
│  │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐            │   │
│  │  │   Auto      │    │   Cloud     │    │   Cloud     │            │   │
│  │  │ Scaling     │    │   Watch     │    │   Trail     │            │   │
│  │  │   Group     │    │   Logs      │    │   (Audit)   │            │   │
│  │  └─────────────┘    └─────────────┘    └─────────────┘            │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Development Environment                      │   │
│  │                                                                     │   │
│  │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐            │   │
│  │  │   Local     │    │   Express   │    │   AWS       │            │   │
│  │  │ Development │───►│   Server    │───►│  Services   │            │   │
│  │  │   Server    │    │   (Port     │    │  (Dev/Test) │            │   │
│  │  │             │    │   1337)     │    │             │            │   │
│  │  └─────────────┘    └─────────────┘    └─────────────┘            │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 📈 Scalability Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Scalability Model                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Horizontal Scaling                            │   │
│  │  • Multiple Express server instances                                │   │
│  │  • Load balancer distribution                                        │   │
│  │  • Session storage in Redis/DynamoDB                                 │   │
│  │  • Stateless application design                                      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Database Scaling                             │   │
│  │  • DynamoDB auto-scaling                                             │   │
│  │  • Read replicas for high availability                               │   │
│  │  • Partitioning strategies                                           │   │
│  │  • Caching layer (ElastiCache)                                       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Storage Scaling                              │   │
│  │  • S3 for file storage                                               │   │
│  │  • CDN for static assets                                             │   │
│  │  • Multi-region deployment                                           │   │
│  │  • Backup and disaster recovery                                      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 🎯 Key Architectural Benefits

1. **Modular Design**: Clear separation of concerns across layers
2. **Scalability**: Cloud-native architecture with auto-scaling capabilities
3. **Security**: Multi-layered security with encryption and authentication
4. **Reliability**: AWS managed services with high availability
5. **Maintainability**: Clean code structure with proper error handling
6. **Performance**: Optimized data flow and caching strategies
7. **Monitoring**: Comprehensive logging and monitoring capabilities
8. **Cost-Effective**: Pay-as-you-use cloud services model

This architecture provides a robust, scalable, and secure foundation for the VIT Complaint Management System.
