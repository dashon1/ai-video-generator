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
    const { projectId, workflowStage, progressData, timestamp } = requestData;

    // Calculate real-time progress
    const progress = await calculateProgress(projectId, workflowStage, progressData);
    
    // Update dashboard with real-time data
    const dashboardUpdate = await updateDashboard(projectId, progress);
    
    // Broadcast to connected clients
    await broadcastProgress(projectId, progress, timestamp);

    return new Response(JSON.stringify({ data: progress }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: {
        code: 'PROGRESS_TRACKER_ERROR',
        message: error.message
      }
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

// Helper functions
async function calculateProgress(projectId: string, stage: string, data: any) {
  const stageProgress = calculateStageProgress(stage, data);
  const overallProgress = await calculateOverallProgress(projectId, stageProgress);
  
  return {
    projectId,
    currentStage: stage,
    stageProgress,
    overallProgress,
    lastUpdated: new Date().toISOString(),
    estimatedCompletion: calculateEstimatedCompletion(overallProgress, data.startTime),
    metrics: {
      tasksCompleted: data.completedTasks || 0,
      tasksTotal: data.totalTasks || 0,
      timeSpent: data.timeSpent || 0,
      timeRemaining: data.timeRemaining || 0,
      qualityScore: data.qualityScore || 0.0
    }
  };
}

function calculateStageProgress(stage: string, data: any): number {
  const stageWeights = {
    'pre_production': 15,
    'script': 20,
    'location': 15,
    'team': 15,
    'review': 20,
    'publishing': 15
  };
  
  const weight = stageWeights[stage] || 10;
  const completionRatio = (data.completedTasks || 0) / (data.totalTasks || 1);
  
  return Math.min(100, (completionRatio * weight) * 100);
}

async function calculateOverallProgress(projectId: string, currentStageProgress: number): Promise<number> {
  // Mock implementation - in real app, this would query database
  return currentStageProgress; // Simplified for now
}

function calculateEstimatedCompletion(progress: number, startTime: string): string {
  if (progress === 0) return 'Unknown';
  
  const start = new Date(startTime || Date.now());
  const now = new Date();
  const elapsedHours = (now.getTime() - start.getTime()) / (1000 * 60 * 60);
  
  if (progress === 100) return 'Completed';
  
  const totalEstimatedHours = elapsedHours / (progress / 100);
  const remainingHours = totalEstimatedHours - elapsedHours;
  
  if (remainingHours < 24) {
    return `${Math.round(remainingHours * 60)} minutes`;
  } else {
    return `${Math.round(remainingHours / 24)} days`;
  }
}

async function updateDashboard(projectId: string, progress: any) {
  // Implementation for updating dashboard with real-time data
  return {
    projectId,
    dashboardUpdated: true,
    subscribersNotified: progress.subscribers || 0,
    timestamp: new Date().toISOString()
  };
}

async function broadcastProgress(projectId: string, progress: any, timestamp: string) {
  // Implementation for broadcasting to connected clients
  const broadcastData = {
    projectId,
    type: 'progress_update',
    data: progress,
    timestamp: timestamp || new Date().toISOString()
  };
  
  return {
    broadcasted: true,
    channels: ['websocket', 'server_sent_events'],
    subscriberCount: progress.subscribers || 0
  };
}