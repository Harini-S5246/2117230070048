# Stage 1 - Notification System Design

## Overview
This project implements a basic notification system that allows users to send, view, and manage notifications. The system is designed to be simple, scalable, and easy to extend in future stages.

---

## Core Features
- Users can create and send notifications
- View all available notifications
- Filter notifications based on a specific user
- Mark notifications as read
- Delete notifications when no longer needed

---

## API Design

### 1. Create Notification  
**POST /api/notifications**

This endpoint is used to create a new notification.

**Request Body:**
{
  "title": "string",
  "message": "string",
  "userId": number
}

**Response:**
Returns the created notification object along with a success status.

---

### 2. Get All Notifications  
**GET /api/notifications**

Fetches the complete list of notifications.

---

### 3. Get Notifications by User  
**GET /api/notifications/user/:userId**

Returns all notifications associated with a particular user.

---

### 4. Mark Notification as Read  
**PUT /api/notifications/:id/read**

Updates the status of a notification from unread to read.

---

### 5. Delete Notification  
**DELETE /api/notifications/:id**

Removes a notification from the system.

---

## Logging Middleware
A custom logging middleware is implemented and applied globally across all routes.  
It records important details such as:
- HTTP method
- Request URL
- Response status code
- Time taken to process the request

This helps in debugging and tracking API activity effectively.

---

## Design Decisions
- An in-memory data structure is used to store notifications for simplicity and faster execution during the test.
- Middleware is applied at the beginning to ensure all incoming requests are logged.
- RESTful API conventions are followed for consistency and clarity.

---

## Real-Time Notification Approach
Currently, the system works on a request-response model.  
In future, real-time updates can be implemented using technologies like:
- WebSockets
- Server-Sent Events (SSE)

---

## Future Improvements
- Integration with a database (e.g., MongoDB)
- User authentication and authorization
- Support for email/SMS notifications
- Improved frontend UI and user experience

# Stage 2 - Data Persistence and Scalability

## Choice of Database
For this system, I would use **MongoDB (NoSQL)** as the primary database.

### Why MongoDB?
- The notification data is **simple and document-based** (title, message, userId, status, timestamp)
- Schema flexibility helps in adding new fields later (e.g., priority, type, metadata)
- High write performance, which is important for notification systems
- Easy to scale horizontally as data grows

---

## Database Schema (MongoDB)

**Collection: notifications**

```json
{
  "_id": "ObjectId",
  "title": "string",
  "message": "string",
  "userId": "number",
  "status": "unread | read",
  "createdAt": "Date",
  "updatedAt": "Date"
}

## Stage 3 - Query Optimization

The given query is incorrect. Correct query:

SELECT * FROM notifications
WHERE studentId = 1042 AND isRead = false
ORDER BY createdAt ASC;

### Why slow?
- Table has 5M records
- No indexing → full scan
- Sorting is expensive

### Fix
CREATE INDEX idx_student_read_created 
ON notifications(studentId, isRead, createdAt);

### Cost
- Without index → O(n)
- With index → O(log n)

### Indexing all columns?
Not recommended:
- Slows writes
- Wastes space
- Not all indexes are used

### Placement query
SELECT DISTINCT studentId
FROM notifications
WHERE notificationType = 'Placement'
AND createdAt >= NOW() - INTERVAL 7 DAY;

## Stage 4 - Performance Optimization

### Problem
DB overloaded due to repeated fetch

### Solutions
1. Caching (Redis)
2. Pagination
3. Lazy loading
4. Fetch only unread

### Best approach
Caching + Pagination

## Stage 5 - Reliable Notification System

### Problems
- Synchronous → slow
- No retry
- Partial failure

### Solution
Use queue-based async system

### Pseudocode

function notify_all(student_ids, message):
    for id in student_ids:
        save_to_db(id, message)
        push_to_queue(id, message)

Worker:
    while queue:
        task = get_task()
        try:
            send_email(task)
            send_push(task)
        except:
            retry(task)