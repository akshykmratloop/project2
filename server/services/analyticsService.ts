import { Conversation, AIUsageLog } from "@shared/schema.js";
import mongoose from "mongoose";

export async function getAnalytics(tenantId: string, dateFrom?: Date, dateTo?: Date) {
  const tenantObjectId = new mongoose.Types.ObjectId(tenantId);
  const matchStage: any = { tenantId: tenantObjectId };
  if (dateFrom || dateTo) {
    matchStage.createdAt = {};
    if (dateFrom) matchStage.createdAt.$gte = dateFrom;
    if (dateTo) matchStage.createdAt.$lte = dateTo;
  }

  const [containment, escalation, resolution, revenue, dropOff, aiCost] = await Promise.all([
    getAIContainmentRate(matchStage),
    getEscalationRate(matchStage),
    getAvgResolutionTime(matchStage),
    getRevenueAssistedByAI(matchStage),
    getFlowDropOffRate(matchStage),
    getAICostSummary(tenantObjectId, dateFrom, dateTo)
  ]);

  return { containment, escalation, resolution, revenue, dropOff, aiCost };
}

async function getAIContainmentRate(matchStage: any) {
  const result = await Conversation.aggregate([
    { $match: { ...matchStage, resolvedByAI: { $ne: null } } },
    { $group: {
      _id: "$resolvedByAI",
      count: { $sum: 1 }
    }}
  ]);

  const resolved = result.find(r => r._id === true)?.count || 0;
  const escalated = result.find(r => r._id === false)?.count || 0;
  const total = resolved + escalated;

  return {
    containedByAI: resolved,
    notContained: escalated,
    total,
    rate: total > 0 ? Math.round((resolved / total) * 10000) / 100 : 0
  };
}

async function getEscalationRate(matchStage: any) {
  const result = await Conversation.aggregate([
    { $match: matchStage },
    { $group: {
      _id: "$escalatedToAgent",
      count: { $sum: 1 }
    }}
  ]);

  const escalated = result.find(r => r._id === true)?.count || 0;
  const notEscalated = result.find(r => r._id === false)?.count || 0;
  const total = escalated + notEscalated;

  return {
    escalated,
    notEscalated,
    total,
    rate: total > 0 ? Math.round((escalated / total) * 10000) / 100 : 0
  };
}

async function getAvgResolutionTime(matchStage: any) {
  const result = await Conversation.aggregate([
    { $match: { ...matchStage, resolvedAt: { $ne: null } } },
    { $project: {
      resolutionMs: { $subtract: ["$resolvedAt", "$createdAt"] }
    }},
    { $group: {
      _id: null,
      avgMs: { $avg: "$resolutionMs" },
      minMs: { $min: "$resolutionMs" },
      maxMs: { $max: "$resolutionMs" },
      count: { $sum: 1 }
    }}
  ]);

  const data = result[0] || { avgMs: 0, minMs: 0, maxMs: 0, count: 0 };
  return {
    avgSeconds: Math.round((data.avgMs || 0) / 1000),
    minSeconds: Math.round((data.minMs || 0) / 1000),
    maxSeconds: Math.round((data.maxMs || 0) / 1000),
    resolvedCount: data.count
  };
}

async function getRevenueAssistedByAI(matchStage: any) {
  const result = await Conversation.aggregate([
    { $match: { ...matchStage, revenueAssisted: { $gt: 0 } } },
    { $group: {
      _id: null,
      totalRevenue: { $sum: "$revenueAssisted" },
      avgRevenue: { $avg: "$revenueAssisted" },
      conversationCount: { $sum: 1 }
    }}
  ]);

  const data = result[0] || { totalRevenue: 0, avgRevenue: 0, conversationCount: 0 };
  return {
    totalRevenue: Math.round(data.totalRevenue * 100) / 100,
    avgRevenuePerConversation: Math.round((data.avgRevenue || 0) * 100) / 100,
    conversationsWithRevenue: data.conversationCount
  };
}

async function getFlowDropOffRate(matchStage: any) {
  const result = await Conversation.aggregate([
    { $match: { ...matchStage, flowId: { $ne: null } } },
    { $group: {
      _id: "$flowDroppedOff",
      count: { $sum: 1 }
    }}
  ]);

  const droppedOff = result.find(r => r._id === true)?.count || 0;
  const completed = result.find(r => r._id === false)?.count || 0;
  const total = droppedOff + completed;

  const stepAnalysis = await Conversation.aggregate([
    { $match: { ...matchStage, flowId: { $ne: null }, flowTotalSteps: { $gt: 0 } } },
    { $project: {
      completionRatio: { $divide: ["$flowStepReached", "$flowTotalSteps"] }
    }},
    { $group: {
      _id: null,
      avgCompletion: { $avg: "$completionRatio" }
    }}
  ]);

  return {
    droppedOff,
    completed,
    total,
    dropOffRate: total > 0 ? Math.round((droppedOff / total) * 10000) / 100 : 0,
    avgFlowCompletion: Math.round((stepAnalysis[0]?.avgCompletion || 0) * 10000) / 100
  };
}

async function getAICostSummary(tenantObjectId: mongoose.Types.ObjectId, dateFrom?: Date, dateTo?: Date) {
  const match: any = { tenantId: tenantObjectId };
  if (dateFrom || dateTo) {
    match.createdAt = {};
    if (dateFrom) match.createdAt.$gte = dateFrom;
    if (dateTo) match.createdAt.$lte = dateTo;
  }

  const result = await AIUsageLog.aggregate([
    { $match: match },
    { $group: {
      _id: "$modelUsed",
      totalTokens: { $sum: "$tokensUsed" },
      totalCost: { $sum: "$estimatedCost" },
      callCount: { $sum: 1 }
    }},
    { $sort: { totalCost: -1 } }
  ]);

  const totals = result.reduce((acc, r) => ({
    totalTokens: acc.totalTokens + r.totalTokens,
    totalCost: acc.totalCost + r.totalCost,
    totalCalls: acc.totalCalls + r.callCount
  }), { totalTokens: 0, totalCost: 0, totalCalls: 0 });

  return {
    byModel: result.map(r => ({
      model: r._id,
      tokens: r.totalTokens,
      cost: Math.round(r.totalCost * 10000) / 10000,
      calls: r.callCount
    })),
    totals: {
      ...totals,
      totalCost: Math.round(totals.totalCost * 10000) / 10000
    }
  };
}
