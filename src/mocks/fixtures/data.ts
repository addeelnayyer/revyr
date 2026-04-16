import type { Call, CallDetail, User, UserDetail, Device, CrmStatus, TranscriptSegment } from '@/types';

const userNames = [
  'Sarah Chen', 'Marcus Johnson', 'Emily Rivera', 'David Kim', 'Rachel Thompson',
  'James Wilson', 'Priya Patel', 'Alex Morgan', 'Lisa Chang', 'Tom Bradley',
];

const departments = ['Sales', 'Support', 'Account Management', 'Engineering', 'Operations'];

export const users: User[] = userNames.map((name, i) => ({
  id: `user-${i + 1}`,
  name,
  email: `${name.toLowerCase().replace(' ', '.')}@revyr.io`,
  role: i === 0 ? 'admin' as const : i < 3 ? 'manager' as const : 'agent' as const,
  status: i < 8 ? 'active' as const : 'inactive' as const,
  avatarUrl: null,
  callCount: Math.floor(Math.random() * 200) + 20,
  department: departments[i % departments.length],
}));

const deviceModels: Record<string, string[]> = {
  'desk-phone': ['Cisco 8845', 'Polycom VVX 450', 'Yealink T54W'],
  'softphone': ['Revyr Desktop', 'Revyr Web Client'],
  'mobile': ['Revyr iOS', 'Revyr Android'],
};

const deviceTypes = ['desk-phone', 'softphone', 'mobile'] as const;

export const devices: Device[] = Array.from({ length: 15 }, (_, i) => {
  const type = deviceTypes[i % 3];
  const models = deviceModels[type];
  return {
    id: `device-${i + 1}`,
    name: `${users[i % users.length].name}'s ${type === 'desk-phone' ? 'Desk Phone' : type === 'softphone' ? 'Softphone' : 'Mobile'}`,
    type,
    status: i < 10 ? (i % 4 === 0 ? 'offline' as const : 'online' as const) : 'unregistered' as const,
    assignedUserId: i < 12 ? users[i % users.length].id : null,
    assignedUserName: i < 12 ? users[i % users.length].name : null,
    model: models[i % models.length],
    ipAddress: type !== 'mobile' ? `192.168.1.${100 + i}` : null,
    lastSeenAt: i < 12 ? new Date(Date.now() - Math.random() * 86400000).toISOString() : null,
  };
});

const contactNames = [
  'John Smith', 'Maria Garcia', 'Robert Brown', 'Jennifer Lee', 'Michael Davis',
  'Amanda White', 'Christopher Hall', 'Jessica Martinez', 'Daniel Anderson', 'Laura Taylor',
  'Kevin Moore', 'Sandra Jackson', 'Brian Harris', 'Nicole Clark', 'Steven Lewis',
];

function randomPhone(): string {
  const area = Math.floor(Math.random() * 900) + 100;
  const prefix = Math.floor(Math.random() * 900) + 100;
  const line = Math.floor(Math.random() * 9000) + 1000;
  return `+1${area}${prefix}${line}`;
}

function randomDate(daysBack: number): string {
  const now = Date.now();
  const past = now - Math.random() * daysBack * 86400000;
  return new Date(past).toISOString();
}

const statuses: Call['status'][] = ['answered', 'answered', 'answered', 'missed', 'voicemail'];
const directions: Call['direction'][] = ['inbound', 'outbound'];

export const calls: Call[] = Array.from({ length: 75 }, (_, i) => {
  const user = users[i % users.length];
  const contact = contactNames[i % contactNames.length];
  const direction = directions[i % 2];
  const status = statuses[i % statuses.length];
  const duration = status === 'answered' ? Math.floor(Math.random() * 600) + 15 : 0;

  return {
    id: `call-${String(i + 1).padStart(3, '0')}`,
    callerName: direction === 'inbound' ? contact : user.name,
    callerNumber: direction === 'inbound' ? randomPhone() : '+18005551234',
    calleeName: direction === 'inbound' ? user.name : contact,
    calleeNumber: direction === 'inbound' ? '+18005551234' : randomPhone(),
    direction,
    status,
    duration,
    startedAt: randomDate(30),
    userId: user.id,
    deviceId: devices[i % devices.length].id,
    hasRecording: status === 'answered' && Math.random() > 0.2,
  };
}).sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

const sampleTranscript: TranscriptSegment[] = [
  { speaker: 'Agent', text: 'Thank you for calling Revyr. My name is Sarah, how can I help you today?', startTime: 0, endTime: 5 },
  { speaker: 'Customer', text: "Hi Sarah, I'm calling about my account setup. I need help configuring the CRM integration.", startTime: 5, endTime: 12 },
  { speaker: 'Agent', text: "I'd be happy to help with that. Let me pull up your account. Can you verify the email address on file?", startTime: 12, endTime: 19 },
  { speaker: 'Customer', text: "Sure, it's john.smith@example.com.", startTime: 19, endTime: 23 },
  { speaker: 'Agent', text: "Perfect, I can see your account. For the CRM integration, you'll want to navigate to Settings, then Integrations. Which CRM are you using?", startTime: 23, endTime: 32 },
  { speaker: 'Customer', text: "We use Salesforce.", startTime: 32, endTime: 35 },
  { speaker: 'Agent', text: "Great choice. Click on the Salesforce card and then hit 'Connect'. It will redirect you to authorize the connection. Once that's done, the sync will start automatically.", startTime: 35, endTime: 47 },
  { speaker: 'Customer', text: "That sounds straightforward. And how long does the initial sync take?", startTime: 47, endTime: 52 },
  { speaker: 'Agent', text: "The initial sync usually completes within 15-30 minutes, depending on the number of records. You'll see a progress indicator on the CRM Status page.", startTime: 52, endTime: 62 },
  { speaker: 'Customer', text: "Perfect, thank you so much for your help!", startTime: 62, endTime: 66 },
  { speaker: 'Agent', text: "You're welcome! Is there anything else I can help you with today?", startTime: 66, endTime: 71 },
  { speaker: 'Customer', text: "No, that's all. Have a great day!", startTime: 71, endTime: 75 },
  { speaker: 'Agent', text: "You too! Goodbye.", startTime: 75, endTime: 78 },
];

export function getCallDetail(callId: string): CallDetail | undefined {
  const call = calls.find((c) => c.id === callId);
  if (!call) return undefined;

  const endedAt = new Date(new Date(call.startedAt).getTime() + call.duration * 1000).toISOString();
  const hasCrm = Math.random() > 0.5;

  return {
    ...call,
    endedAt,
    recordingUrl: call.hasRecording ? `https://storage.revyr.io/recordings/${call.id}.mp3` : null,
    transcript: call.hasRecording ? sampleTranscript : [],
    notes: call.status === 'answered' ? 'Customer inquiry regarding CRM integration setup. Issue resolved.' : '',
    crmContactId: hasCrm ? `crm-contact-${Math.floor(Math.random() * 1000)}` : null,
    crmProvider: hasCrm ? 'salesforce' : null,
  };
}

export function getUserDetail(userId: string): UserDetail | undefined {
  const user = users.find((u) => u.id === userId);
  if (!user) return undefined;

  const userCalls = calls.filter((c) => c.userId === userId).slice(0, 10);
  const userDevices = devices.filter((d) => d.assignedUserId === userId);
  const answeredCalls = userCalls.filter((c) => c.status === 'answered');
  const totalMinutes = answeredCalls.reduce((sum, c) => sum + c.duration, 0) / 60;

  return {
    ...user,
    phone: randomPhone(),
    extension: `${1000 + parseInt(userId.split('-')[1])}`,
    recentCalls: userCalls,
    assignedDevices: userDevices,
    joinedAt: randomDate(365),
    lastActiveAt: randomDate(7),
    avgCallDuration: answeredCalls.length > 0 ? Math.round(totalMinutes / answeredCalls.length * 60) : 0,
    totalCallMinutes: Math.round(totalMinutes),
  };
}

export const crmStatuses: CrmStatus[] = [
  {
    provider: 'salesforce',
    displayName: 'Salesforce',
    status: 'connected',
    lastSyncAt: new Date(Date.now() - 300000).toISOString(),
    recordsSynced: 12847,
    errorMessage: null,
  },
  {
    provider: 'hubspot',
    displayName: 'HubSpot',
    status: 'pending',
    lastSyncAt: null,
    recordsSynced: 0,
    errorMessage: null,
  },
  {
    provider: 'zoho',
    displayName: 'Zoho CRM',
    status: 'error',
    lastSyncAt: new Date(Date.now() - 7200000).toISOString(),
    recordsSynced: 3421,
    errorMessage: 'Authentication token expired. Please reconnect.',
  },
];
