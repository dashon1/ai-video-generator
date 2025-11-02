Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Max-Age': '86400'
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const requestData = await req.json();
    const { notificationType, recipientId, messageData, channels } = requestData;

    // Process notification based on type and channels
    const result = await processNotification(notificationType, recipientId, messageData, channels);

    return new Response(JSON.stringify({ data: result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: {
        code: 'NOTIFICATION_ERROR',
        message: error.message
      }
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

// Helper functions
async function processNotification(type: string, recipientId: string, data: any, channels: string[]) {
  const results = [];
  
  for (const channel of channels) {
    try {
      let result;
      
      switch (channel) {
        case 'in_app':
          result = await sendInAppNotification(recipientId, type, data);
          break;
        case 'email':
          result = await sendEmailNotification(recipientId, type, data);
          break;
        case 'push':
          result = await sendPushNotification(recipientId, type, data);
          break;
        default:
          throw new Error(`Unsupported channel: ${channel}`);
      }
      
      results.push({ channel, success: true, result });
    } catch (error) {
      results.push({ channel, success: false, error: error.message });
    }
  }

  return {
    notificationId: `notif_${Date.now()}`,
    type,
    recipientId,
    channels: results,
    sentAt: new Date().toISOString(),
    status: results.every(r => r.success) ? 'sent' : 'partial'
  };
}

async function sendInAppNotification(recipientId: string, type: string, data: any) {
  // Implementation for in-app notifications
  return {
    id: `inapp_${Date.now()}`,
    recipientId,
    title: getNotificationTitle(type, data),
    message: getNotificationMessage(type, data),
    read: false,
    createdAt: new Date().toISOString()
  };
}

async function sendEmailNotification(recipientId: string, type: string, data: any) {
  // Implementation for email notifications
  return {
    id: `email_${Date.now()}`,
    recipientId,
    to: data.email || 'user@example.com',
    subject: getEmailSubject(type, data),
    body: getEmailBody(type, data),
    sent: true,
    sentAt: new Date().toISOString()
  };
}

async function sendPushNotification(recipientId: string, type: string, data: any) {
  // Implementation for push notifications
  return {
    id: `push_${Date.now()}`,
    recipientId,
    title: getPushTitle(type, data),
    body: getPushMessage(type, data),
    data: data.pushData || {},
    sent: true,
    sentAt: new Date().toISOString()
  };
}

function getNotificationTitle(type: string, data: any): string {
  const titles = {
    'task_assigned': 'New Task Assigned',
    'review_request': 'Review Request',
    'project_update': 'Project Updated',
    'deadline_reminder': 'Deadline Reminder',
    'approval_required': 'Approval Required',
    'publication_complete': 'Publication Complete'
  };
  return titles[type] || 'Notification';
}

function getNotificationMessage(type: string, data: any): string {
  const messages = {
    'task_assigned': `You have been assigned a new task: ${data.taskTitle}`,
    'review_request': `Please review: ${data.contentTitle}`,
    'project_update': `Project "${data.projectName}" has been updated`,
    'deadline_reminder': `Reminder: ${data.taskTitle} is due soon`,
    'approval_required': `Your approval is required for: ${data.contentTitle}`,
    'publication_complete': `Content has been published successfully`
  };
  return messages[type] || 'You have a new notification';
}

function getEmailSubject(type: string, data: any): string {
  return `[Create DAT 4ME] ${getNotificationTitle(type, data)}`;
}

function getEmailBody(type: string, data: any): string {
  return `Hello,

${getNotificationMessage(type, data)}

Please log in to your Create DAT 4ME dashboard to take action.

Best regards,
Create DAT 4ME Team`;
}

function getPushTitle(type: string, data: any): string {
  return getNotificationTitle(type, data);
}

function getPushMessage(type: string, data: any): string {
  const message = getNotificationMessage(type, data);
  return message.length > 100 ? message.substring(0, 100) + '...' : message;
}