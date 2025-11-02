# Create DAT 4ME - API Specification

## Overview

The Create DAT 4ME REST API provides comprehensive functionality for project management, workflow automation, team collaboration, and media management. This specification defines all available endpoints, request/response formats, and authentication mechanisms.

**Base URL:** `https://api.create-dat4me.com/v1`

**Authentication:** JWT Bearer tokens (except for signup/signin)

**Content-Type:** `application/json` (unless specified otherwise)

---

## Authentication Endpoints

### POST /auth/signup
Create a new user account with email verification.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "company": "Example Corp"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Account created successfully. Please check your email for verification.",
  "data": {
    "userId": "usr_123456789",
    "email": "user@example.com",
    "status": "pending_verification"
  }
}
```

**Status Codes:**
- `201` - User created successfully
- `400` - Invalid input data
- `409` - Email already exists
- `500` - Server error

### POST /auth/signin
Authenticate user with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600,
    "user": {
      "id": "usr_123456789",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "user",
      "profileImage": "https://cdn.create-dat4me.com/avatars/usr_123456789.jpg"
    }
  }
}
```

**Status Codes:**
- `200` - Authentication successful
- `401` - Invalid credentials
- `400` - Invalid input data

### POST /auth/google
Authenticate user with Google OAuth.

**Request Headers:**
```
Authorization: Bearer <google_oauth_token>
```

**Request Body:**
```json
{
  "googleToken": "ya29.a0AfH6SMB...",
  "referrerCode": "DAT4ME2024"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr_123456789",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "provider": "google",
      "role": "user"
    }
  }
}
```

### POST /auth/logout
Terminate user session.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### GET /auth/profile
Retrieve current user profile information.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "usr_123456789",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "company": "Example Corp",
    "role": "user",
    "subscription": {
      "plan": "pro",
      "status": "active",
      "expiresAt": "2024-12-31T23:59:59Z"
    },
    "preferences": {
      "theme": "dark",
      "notifications": true,
      "language": "en"
    },
    "createdAt": "2024-01-15T10:30:00Z",
    "lastLoginAt": "2024-11-02T08:12:23Z"
  }
}
```

---

## Project Management Endpoints

### GET /projects
Retrieve user's project list with pagination and filtering.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `page` (integer, default: 1) - Page number
- `limit` (integer, default: 20, max: 100) - Items per page
- `status` (string) - Filter by project status
- `search` (string) - Search in project names
- `sort` (string) - Sort field (createdAt, name, status)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "prj_123456789",
        "name": "Brand Campaign 2024",
        "description": "Comprehensive brand awareness campaign",
        "status": "in_progress",
        "stage": "content_creation",
        "progress": 45,
        "thumbnail": "https://cdn.create-dat4me.com/thumbnails/prj_123456789.jpg",
        "teamSize": 5,
        "deadline": "2024-12-31T23:59:59Z",
        "createdAt": "2024-10-01T10:00:00Z",
        "updatedAt": "2024-11-01T15:30:00Z",
        "owner": {
          "id": "usr_123456789",
          "name": "John Doe",
          "email": "user@example.com"
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalItems": 45,
      "itemsPerPage": 20,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### POST /projects
Create a new project.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "name": "Brand Campaign 2024",
  "description": "Comprehensive brand awareness campaign",
  "projectType": "marketing",
  "industry": "technology",
  "targetAudience": {
    "ageRange": "25-45",
    "demographics": "professionals",
    "interests": ["tech", "business"]
  },
  "budget": {
    "currency": "USD",
    "amount": 50000,
    "allocation": {
      "media": 30000,
      "production": 15000,
      "tools": 5000
    }
  },
  "deadline": "2024-12-31T23:59:59Z",
  "tags": ["branding", "digital", "campaign"]
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "prj_123456789",
    "name": "Brand Campaign 2024",
    "description": "Comprehensive brand awareness campaign",
    "status": "planning",
    "stage": "briefing",
    "progress": 0,
    "createdAt": "2024-11-02T08:12:23Z",
    "workflow": {
      "currentStage": "briefing",
      "stages": [
        {
          "id": "stage_1",
          "name": "Briefing",
          "status": "active",
          "progress": 0,
          "dueDate": "2024-11-09T08:12:23Z"
        }
      ]
    }
  }
}
```

### GET /projects/:id
Retrieve detailed project information.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "prj_123456789",
    "name": "Brand Campaign 2024",
    "description": "Comprehensive brand awareness campaign",
    "status": "in_progress",
    "stage": "content_creation",
    "progress": 45,
    "metrics": {
      "tasksCompleted": 18,
      "totalTasks": 40,
      "deadlineAdherence": 92,
      "budgetUtilization": 35
    },
    "assets": {
      "documents": 12,
      "images": 8,
      "videos": 3,
      "other": 5
    },
    "team": {
      "owner": {
        "id": "usr_123456789",
        "name": "John Doe",
        "role": "owner"
      },
      "members": [
        {
          "id": "usr_987654321",
          "name": "Jane Smith",
          "role": "designer",
          "permissions": ["read", "write"]
        }
      ]
    },
    "createdAt": "2024-10-01T10:00:00Z",
    "updatedAt": "2024-11-01T15:30:00Z",
    "lastActivityAt": "2024-11-02T07:45:00Z"
  }
}
```

### PUT /projects/:id
Update project information.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "name": "Updated Brand Campaign 2024",
  "description": "Enhanced comprehensive brand awareness campaign",
  "status": "in_progress",
  "deadline": "2025-01-31T23:59:59Z",
  "tags": ["branding", "digital", "campaign", "social-media"]
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Project updated successfully",
  "data": {
    "id": "prj_123456789",
    "updatedFields": ["name", "description", "deadline", "tags"],
    "updatedAt": "2024-11-02T08:12:23Z"
  }
}
```

### DELETE /projects/:id
Delete a project.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Project deleted successfully"
}
```

**Status Codes:**
- `200` - Project deleted
- `403` - Insufficient permissions
- `404` - Project not found
- `409` - Cannot delete active project

---

## Workflow Management Endpoints

### GET /projects/:id/workflow
Retrieve current workflow stage and progress.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "projectId": "prj_123456789",
    "currentStage": {
      "id": "stage_3",
      "name": "Content Creation",
      "description": "Creating marketing materials and assets",
      "status": "active",
      "progress": 65,
      "startedAt": "2024-10-15T09:00:00Z",
      "dueDate": "2024-11-20T17:00:00Z",
      "tasks": [
        {
          "id": "task_1",
          "title": "Design social media templates",
          "status": "completed",
          "assignedTo": "usr_987654321"
        },
        {
          "id": "task_2",
          "title": "Create video content",
          "status": "in_progress",
          "assignedTo": "usr_555666777"
        }
      ]
    },
    "workflow": {
      "totalStages": 6,
      "completedStages": 2,
      "progress": 33,
      "estimatedCompletion": "2024-12-15T17:00:00Z"
    }
  }
}
```

### PUT /projects/:id/workflow/:stage
Advance workflow to next stage.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "action": "advance",
  "stageData": {
    "notes": "Briefing phase completed successfully",
    "completedTasks": ["task_1", "task_2"],
    "deliverables": [
      {
        "type": "document",
        "title": "Project Brief",
        "id": "doc_123456"
      }
    ]
  }
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "projectId": "prj_123456789",
    "previousStage": {
      "id": "stage_2",
      "name": "Planning",
      "status": "completed"
    },
    "currentStage": {
      "id": "stage_3",
      "name": "Content Creation",
      "status": "active",
      "progress": 0,
      "startedAt": "2024-11-02T08:12:23Z"
    },
    "nextStages": [
      {
        "id": "stage_4",
        "name": "Review",
        "status": "pending"
      }
    ]
  }
}
```

### GET /projects/:id/progress
Track detailed project progress and analytics.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "projectId": "prj_123456789",
    "overallProgress": 45,
    "milestones": [
      {
        "name": "Briefing Complete",
        "status": "completed",
        "completedAt": "2024-10-10T15:00:00Z",
        "progress": 100
      },
      {
        "name": "Planning Complete",
        "status": "completed",
        "completedAt": "2024-10-20T12:00:00Z",
        "progress": 100
      },
      {
        "name": "Content Creation",
        "status": "in_progress",
        "targetDate": "2024-11-20T17:00:00Z",
        "progress": 65
      },
      {
        "name": "Review & Approval",
        "status": "pending",
        "targetDate": "2024-12-05T17:00:00Z",
        "progress": 0
      }
    ],
    "timeTracking": {
      "estimatedHours": 240,
      "loggedHours": 156,
      "remainingHours": 84,
      "productivityScore": 87
    },
    "budgetTracking": {
      "totalBudget": 50000,
      "spentAmount": 17500,
      "remainingAmount": 32500,
      "utilizationRate": 35
    },
    "teamPerformance": {
      "activeMembers": 5,
      "tasksCompleted": 18,
      "tasksInProgress": 8,
      "averageTaskCompletionTime": "2.3 days"
    }
  }
}
```

---

## Media Management Endpoints

### POST /media/upload
Upload media files to the platform.

**Request Headers:**
```
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `file` (required) - The file to upload
- `projectId` (string) - Associated project ID
- `category` (string) - Asset category (image, video, document, audio)
- `tags` (array) - File tags
- `description` (string) - File description

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "med_123456789",
    "filename": "hero-image.jpg",
    "originalName": "hero-banner.jpg",
    "mimeType": "image/jpeg",
    "size": 2457600,
    "url": "https://cdn.create-dat4me.com/projects/prj_123456789/media/med_123456789.jpg",
    "thumbnail": "https://cdn.create-dat4me.com/projects/prj_123456789/thumbs/med_123456789.jpg",
    "dimensions": {
      "width": 1920,
      "height": 1080
    },
    "projectId": "prj_123456789",
    "category": "image",
    "tags": ["hero", "banner", "website"],
    "uploadedAt": "2024-11-02T08:12:23Z",
    "expiresAt": null
  }
}
```

**Status Codes:**
- `201` - File uploaded successfully
- `400` - Invalid file or missing required fields
- `413` - File too large
- `415` - Unsupported file type

### GET /media/:id
Retrieve media file information and metadata.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "med_123456789",
    "filename": "hero-image.jpg",
    "originalName": "hero-banner.jpg",
    "mimeType": "image/jpeg",
    "size": 2457600,
    "url": "https://cdn.create-dat4me.com/projects/prj_123456789/media/med_123456789.jpg",
    "downloadUrl": "https://cdn.create-dat4me.com/projects/prj_123456789/media/med_123456789.jpg?download=true",
    "thumbnail": "https://cdn.create-dat4me.com/projects/prj_123456789/thumbs/med_123456789.jpg",
    "dimensions": {
      "width": 1920,
      "height": 1080
    },
    "duration": null,
    "projectId": "prj_123456789",
    "category": "image",
    "tags": ["hero", "banner", "website"],
    "description": "Main hero banner for website",
    "metadata": {
      "camera": "Canon EOS R5",
      "settings": "f/2.8, 1/250s, ISO 100",
      "colorSpace": "sRGB"
    },
    "usage": {
      "downloads": 15,
      "lastAccessed": "2024-11-01T14:30:00Z"
    },
    "uploadedAt": "2024-11-02T08:12:23Z",
    "expiresAt": null
  }
}
```

### POST /media/generate-ai
Generate AI-powered media content.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "type": "image",
  "prompt": "Create a modern, minimalist logo for a tech startup",
  "style": "modern, minimalist, professional",
  "dimensions": {
    "width": 1024,
    "height": 1024
  },
  "projectId": "prj_123456789",
  "parameters": {
    "quality": "high",
    "variations": 4,
    "enhance": true
  }
}
```

**Response:** `202 Accepted`
```json
{
  "success": true,
  "message": "AI generation started. Check progress with task ID.",
  "data": {
    "taskId": "task_ai_123456789",
    "status": "processing",
    "estimatedTime": 120,
    "projectId": "prj_123456789"
  }
}
```

**Status Codes:**
- `202` - Generation started
- `400` - Invalid prompt or parameters
- `402` - Insufficient credits
- `429` - Rate limit exceeded

### GET /media/generate-ai/:taskId
Check AI generation progress.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "taskId": "task_ai_123456789",
    "status": "completed",
    "progress": 100,
    "results": [
      {
        "id": "med_987654321",
        "url": "https://cdn.create-dat4me.com/ai-generated/task_ai_123456789/result_1.jpg",
        "thumbnail": "https://cdn.create-dat4me.com/ai-generated/task_ai_123456789/thumb_1.jpg",
        "prompt": "Create a modern, minimalist logo for a tech startup",
        "seed": 12345,
        "style": "modern, minimalist, professional"
      }
    ],
    "generationTime": 95,
    "creditsUsed": 10,
    "completedAt": "2024-11-02T08:15:45Z"
  }
}
```

### DELETE /media/:id
Delete media file.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Media file deleted successfully",
  "data": {
    "deletedAt": "2024-11-02T08:12:23Z",
    "projectImpact": {
      "affectedProjects": 2,
      "updatedTasks": 1
    }
  }
}
```

**Status Codes:**
- `200` - File deleted successfully
- `403` - Insufficient permissions
- `404` - File not found
- `409` - File is in use

---

## Team Collaboration Endpoints

### POST /projects/:id/team/invite
Invite team member to project.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "email": "newmember@example.com",
  "role": "designer",
  "permissions": ["read", "write", "upload"],
  "message": "You're invited to join our brand campaign project",
  "expiryDays": 7
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "inviteId": "inv_123456789",
    "email": "newmember@example.com",
    "role": "designer",
    "status": "pending",
    "inviteUrl": "https://app.create-dat4me.com/accept-invite/inv_123456789",
    "expiresAt": "2024-11-09T08:12:23Z",
    "sentAt": "2024-11-02T08:12:23Z"
  }
}
```

### GET /projects/:id/team
List all team members with their roles and permissions.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "projectId": "prj_123456789",
    "team": {
      "owner": {
        "id": "usr_123456789",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "owner",
        "permissions": ["admin"],
        "joinedAt": "2024-10-01T10:00:00Z",
        "lastActiveAt": "2024-11-02T07:45:00Z"
      },
      "members": [
        {
          "id": "usr_987654321",
          "name": "Jane Smith",
          "email": "jane@example.com",
          "role": "designer",
          "permissions": ["read", "write", "upload"],
          "status": "active",
          "joinedAt": "2024-10-05T14:30:00Z",
          "lastActiveAt": "2024-11-01T16:20:00Z",
          "contributions": {
            "tasksCompleted": 12,
            "filesUploaded": 8,
            "commentsPosted": 45
          }
        }
      ],
      "pending": [
        {
          "email": "newmember@example.com",
          "role": "designer",
          "status": "pending",
          "invitedAt": "2024-11-02T08:12:23Z",
          "expiresAt": "2024-11-09T08:12:23Z"
        }
      ]
    },
    "totalMembers": 2,
    "activeMembers": 2,
    "pendingInvites": 1
  }
}
```

### PUT /projects/:id/team/:userId
Update team member permissions and role.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "role": "senior_designer",
  "permissions": ["read", "write", "upload", "delete", "admin"]
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Team member permissions updated successfully",
  "data": {
    "userId": "usr_987654321",
    "projectId": "prj_123456789",
    "previousRole": "designer",
    "newRole": "senior_designer",
    "previousPermissions": ["read", "write", "upload"],
    "newPermissions": ["read", "write", "upload", "delete", "admin"],
    "updatedBy": "usr_123456789",
    "updatedAt": "2024-11-02T08:12:23Z"
  }
}
```

### DELETE /projects/:id/team/:userId
Remove team member from project.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "reason": "project_completed",
  "notifyUser": true
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Team member removed successfully",
  "data": {
    "userId": "usr_987654321",
    "projectId": "prj_123456789",
    "removedAt": "2024-11-02T08:12:23Z",
    "finalContributions": {
      "tasksCompleted": 12,
      "filesUploaded": 8,
      "commentsPosted": 45
    }
  }
}
```

---

## Review & Feedback Endpoints

### POST /projects/:id/reviews
Create a new review or feedback entry.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "type": "asset_review",
  "title": "Logo Design Review",
  "content": "Great progress on the logo! The color scheme works well, but consider simplifying the text element.",
  "rating": 4,
  "priority": "medium",
  "status": "open",
  "relatedAssets": [
    {
      "id": "med_987654321",
      "type": "image"
    }
  ],
  "assignees": ["usr_987654321"],
  "dueDate": "2024-11-05T17:00:00Z",
  "tags": ["logo", "branding", "design"]
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "rev_123456789",
    "projectId": "prj_123456789",
    "type": "asset_review",
    "title": "Logo Design Review",
    "content": "Great progress on the logo! The color scheme works well, but consider simplifying the text element.",
    "rating": 4,
    "priority": "medium",
    "status": "open",
    "relatedAssets": [
      {
        "id": "med_987654321",
        "type": "image",
        "thumbnail": "https://cdn.create-dat4me.com/thumbs/med_987654321.jpg"
      }
    ],
    "assignees": [
      {
        "id": "usr_987654321",
        "name": "Jane Smith"
      }
    ],
    "createdBy": {
      "id": "usr_123456789",
      "name": "John Doe"
    },
    "createdAt": "2024-11-02T08:12:23Z",
    "dueDate": "2024-11-05T17:00:00Z",
    "comments": 0,
    "tags": ["logo", "branding", "design"]
  }
}
```

### GET /projects/:id/reviews
Retrieve project reviews with filtering and pagination.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `status` (string) - Filter by status (open, in_progress, resolved, closed)
- `type` (string) - Filter by type
- `assignee` (string) - Filter by assigned user
- `priority` (string) - Filter by priority
- `page` (integer) - Page number
- `limit` (integer) - Items per page

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": "rev_123456789",
        "type": "asset_review",
        "title": "Logo Design Review",
        "content": "Great progress on the logo! The color scheme works well, but consider simplifying the text element.",
        "rating": 4,
        "priority": "medium",
        "status": "open",
        "assignees": [
          {
            "id": "usr_987654321",
            "name": "Jane Smith",
            "avatar": "https://cdn.create-dat4me.com/avatars/usr_987654321.jpg"
          }
        ],
        "createdBy": {
          "id": "usr_123456789",
          "name": "John Doe",
          "avatar": "https://cdn.create-dat4me.com/avatars/usr_123456789.jpg"
        },
        "createdAt": "2024-11-02T08:12:23Z",
        "updatedAt": "2024-11-02T08:12:23Z",
        "comments": 3,
        "tags": ["logo", "branding", "design"],
        "relatedAssets": [
          {
            "id": "med_987654321",
            "type": "image",
            "thumbnail": "https://cdn.create-dat4me.com/thumbs/med_987654321.jpg"
          }
        ]
      }
    ],
    "summary": {
      "total": 15,
      "open": 5,
      "in_progress": 3,
      "resolved": 4,
      "closed": 3,
      "averageRating": 3.8,
      "highPriority": 2
    },
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "totalItems": 15,
      "itemsPerPage": 20
    }
  }
}
```

### GET /reviews/:id
Retrieve detailed review information with all comments.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "rev_123456789",
    "projectId": "prj_123456789",
    "type": "asset_review",
    "title": "Logo Design Review",
    "content": "Great progress on the logo! The color scheme works well, but consider simplifying the text element.",
    "rating": 4,
    "priority": "medium",
    "status": "open",
    "relatedAssets": [
      {
        "id": "med_987654321",
        "type": "image",
        "url": "https://cdn.create-dat4me.com/projects/prj_123456789/media/med_987654321.jpg",
        "thumbnail": "https://cdn.create-dat4me.com/thumbs/med_987654321.jpg",
        "metadata": {
          "filename": "logo-v2.jpg",
          "dimensions": {"width": 1024, "height": 1024}
        }
      }
    ],
    "assignees": [
      {
        "id": "usr_987654321",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "avatar": "https://cdn.create-dat4me.com/avatars/usr_987654321.jpg"
      }
    ],
    "createdBy": {
      "id": "usr_123456789",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "https://cdn.create-dat4me.com/avatars/usr_123456789.jpg"
    },
    "createdAt": "2024-11-02T08:12:23Z",
    "updatedAt": "2024-11-02T08:12:23Z",
    "dueDate": "2024-11-05T17:00:00Z",
    "tags": ["logo", "branding", "design"],
    "comments": [
      {
        "id": "com_123456789",
        "content": "Thanks for the feedback! I'll work on simplifying the text element.",
        "author": {
          "id": "usr_987654321",
          "name": "Jane Smith",
          "avatar": "https://cdn.create-dat4me.com/avatars/usr_987654321.jpg"
        },
        "createdAt": "2024-11-02T09:30:00Z",
        "mentions": []
      },
      {
        "id": "com_987654321",
        "content": "Looking forward to seeing the updated version!",
        "author": {
          "id": "usr_123456789",
          "name": "John Doe",
          "avatar": "https://cdn.create-dat4me.com/avatars/usr_123456789.jpg"
        },
        "createdAt": "2024-11-02T10:15:00Z",
        "mentions": []
      }
    ],
    "activity": [
      {
        "type": "created",
        "user": "John Doe",
        "timestamp": "2024-11-02T08:12:23Z"
      },
      {
        "type": "comment",
        "user": "Jane Smith",
        "timestamp": "2024-11-02T09:30:00Z"
      },
      {
        "type": "comment",
        "user": "John Doe",
        "timestamp": "2024-11-02T10:15:00Z"
      }
    ]
  }
}
```

### PUT /reviews/:id/approve
Approve or update review status.

**Request Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "status": "approved",
  "comments": "Excellent work! The logo meets all our requirements.",
  "rating": 5,
  "notifyTeam": true
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "reviewId": "rev_123456789",
    "previousStatus": "open",
    "newStatus": "approved",
    "rating": 5,
    "approvedBy": {
      "id": "usr_123456789",
      "name": "John Doe"
    },
    "approvedAt": "2024-11-02T08:12:23Z",
    "notified": {
      "teamMembers": 2,
      "assignees": 1
    }
  }
}
```

---

## Admin Endpoints

### GET /admin/dashboard
Retrieve comprehensive admin dashboard overview.

**Request Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalUsers": 15420,
      "activeUsers": 8934,
      "totalProjects": 3456,
      "activeProjects": 1245,
      "totalStorageUsed": "2.4 TB",
      "monthlyGrowth": {
        "users": 12.5,
        "projects": 8.3,
        "revenue": 15.7
      }
    },
    "recentActivity": {
      "newUsers": 45,
      "newProjects": 12,
      "supportTickets": 8,
      "systemAlerts": 2
    },
    "financial": {
      "monthlyRevenue": 125000,
      "subscriptionBreakdown": {
        "free": 8900,
        "pro": 5200,
        "enterprise": 320
      },
      "churnRate": 3.2,
      "averageRevenuePerUser": 45.80
    },
    "performance": {
      "apiResponseTime": 245,
      "serverUptime": 99.9,
      "errorRate": 0.02,
      "userSatisfaction": 4.6
    },
    "topProjects": [
      {
        "id": "prj_123456789",
        "name": "Enterprise Campaign",
        "owner": "Tech Corp",
        "status": "in_progress",
        "teamSize": 15,
        "budget": 250000
      }
    ]
  }
}
```

### GET /admin/users
Retrieve user management data with advanced filtering.

**Request Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Query Parameters:**
- `page` (integer) - Page number
- `limit` (integer) - Items per page
- `status` (string) - Filter by user status
- `plan` (string) - Filter by subscription plan
- `search` (string) - Search in names/emails
- `sort` (string) - Sort field
- `dateFrom` (date) - Filter by registration date
- `dateTo` (date) - Filter by registration date

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "usr_123456789",
        "name": "John Doe",
        "email": "john@example.com",
        "status": "active",
        "plan": "pro",
        "subscription": {
          "status": "active",
          "currentPeriodEnd": "2024-12-31T23:59:59Z",
          "monthlyPrice": 29.99
        },
        "usage": {
          "projects": 12,
          "storageUsed": "2.4 GB",
          "apiCalls": 15420
        },
        "metadata": {
          "company": "Example Corp",
          "role": "Marketing Manager",
          "referrer": "google",
          "lastLoginAt": "2024-11-02T07:45:00Z",
          "registrationDate": "2024-01-15T10:30:00Z"
        }
      }
    ],
    "summary": {
      "total": 15420,
      "active": 8934,
      "inactive": 4234,
      "trial": 2252,
      "planDistribution": {
        "free": 8900,
        "pro": 5200,
        "enterprise": 1320
      }
    },
    "pagination": {
      "currentPage": 1,
      "totalPages": 154,
      "totalItems": 15420,
      "itemsPerPage": 100
    }
  }
}
```

### GET /admin/projects
Retrieve comprehensive project management data.

**Request Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "prj_123456789",
        "name": "Brand Campaign 2024",
        "owner": {
          "id": "usr_123456789",
          "name": "John Doe",
          "email": "john@example.com",
          "plan": "pro"
        },
        "status": "in_progress",
        "category": "marketing",
        "progress": 45,
        "teamSize": 5,
        "budget": 50000,
        "timeline": {
          "startDate": "2024-10-01T10:00:00Z",
          "deadline": "2024-12-31T23:59:59Z",
          "daysRemaining": 59
        },
        "metrics": {
          "tasksCompleted": 18,
          "filesUploaded": 42,
          "storageUsed": "1.2 GB"
        },
        "createdAt": "2024-10-01T10:00:00Z",
        "updatedAt": "2024-11-01T15:30:00Z"
      }
    ],
    "summary": {
      "total": 3456,
      "active": 1245,
      "completed": 1567,
      "onHold": 344,
      "cancelled": 300,
      "averageProgress": 67,
      "categoryDistribution": {
        "marketing": 1234,
        "design": 987,
        "development": 765,
        "other": 470
      }
    },
    "topPerformers": {
      "mostActive": {
        "projectId": "prj_987654321",
        "name": "Global Launch Campaign",
        "completionRate": 94
      },
      "highestBudget": {
        "projectId": "prj_555666777",
        "name": "Enterprise Redesign",
        "budget": 500000
      }
    },
    "pagination": {
      "currentPage": 1,
      "totalPages": 35,
      "totalItems": 3456,
      "itemsPerPage": 100
    }
  }
}
```

---

## Error Handling

All endpoints return consistent error responses:

**Response:** `4xx/5xx`
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid data",
    "details": {
      "field": "email",
      "issue": "Invalid email format"
    }
  },
  "timestamp": "2024-11-02T08:12:23Z",
  "requestId": "req_123456789"
}
```

**Common Error Codes:**
- `AUTHENTICATION_REQUIRED` - Missing or invalid authentication
- `INSUFFICIENT_PERMISSIONS` - User lacks required permissions
- `RESOURCE_NOT_FOUND` - Requested resource doesn't exist
- `VALIDATION_ERROR` - Invalid input data
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `SERVER_ERROR` - Internal server error

---

## Rate Limiting

API requests are rate limited based on user tier:

| Tier | Requests/Minute | Requests/Hour |
|------|----------------|---------------|
| Free | 60 | 1,000 |
| Pro | 300 | 10,000 |
| Enterprise | 1,000 | 50,000 |

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1635766400
```

---

## Pagination

List endpoints support pagination with the following parameters:

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)

Response includes pagination metadata:
```json
{
  "pagination": {
    "currentPage": 1,
    "totalPages": 10,
    "totalItems": 200,
    "itemsPerPage": 20,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

## Webhooks

The platform supports webhooks for real-time event notifications:

**Supported Events:**
- `project.created`
- `project.updated`
- `project.completed`
- `team.member_added`
- `team.member_removed`
- `review.created`
- `review.approved`
- `media.uploaded`
- `workflow.stage_changed`

**Webhook Payload Example:**
```json
{
  "event": "project.created",
  "timestamp": "2024-11-02T08:12:23Z",
  "data": {
    "project": {
      "id": "prj_123456789",
      "name": "Brand Campaign 2024",
      "ownerId": "usr_123456789"
    }
  }
}
```

---

## SDKs and Libraries

Official SDKs are available for:

- **JavaScript/TypeScript** - `@create-dat4me/sdk`
- **Python** - `create-dat4me-python`
- **PHP** - `create-dat4me/php`
- **Ruby** - `create-dat4me-ruby`
- **Go** - `github.com/create-dat4me/go-sdk`

---

## Support

For API support and documentation:
- **Documentation:** https://docs.create-dat4me.com
- **Support:** https://support.create-dat4me.com
- **Status Page:** https://status.create-dat4me.com
- **API Version:** v1
- **Last Updated:** 2024-11-02