import { API_BASE_URL, formatApiBase } from './apiConfig.js';
import { invalidateAdminCache } from './adminService.js';

export { API_BASE_URL, formatApiBase };
export function cleanPhoneNumber(phone) {
  let clean = phone ? String(phone).trim().replace(/\D/g, '') : '';
  if (clean.length === 12 && clean.startsWith('91')) {
    clean = clean.slice(2);
  } else if (clean.length === 11 && clean.startsWith('0')) {
    clean = clean.slice(1);
  }
  return clean;
}

export async function submitRegistration(rawData, eventConfig) {
  const eventCode = (eventConfig.code || 'GEN').toUpperCase();
  const hasExtraMembers = (eventConfig.maxTeamSize || 1) > 1 && (rawData.teamSize || 1) > 1;
  const isTeam =
    (eventConfig.maxTeamSize || 1) > 1 ||
    eventConfig.registrationType === 'team' ||
    Boolean(rawData.teamName?.trim());

  const cleanLeaderPhone = cleanPhoneNumber(rawData.leader.phone);
  const leaderDept = (rawData.leader.department || rawData.leader.branch || '').trim();
  const defaultCollege = (rawData.leader.college || 'Government College of Engineering, Amravati').trim();

  // 2. Prepare payload matching Express / MongoDB controller
  const mongoPayload = {
    eventId: eventConfig.id,
    eventCode,
    eventName: eventConfig.name,
    registrationType: isTeam ? 'team' : 'individual',
    teamName: rawData.teamName?.trim() || undefined,
    teamLeader: isTeam
      ? {
          name: rawData.leader.name.trim(),
          email: rawData.leader.email.trim().toLowerCase(),
          phone: cleanLeaderPhone,
          college: defaultCollege,
          branch: leaderDept,
          department: leaderDept,
          year: rawData.leader.year,
        }
      : undefined,
    participant: !isTeam
      ? {
          name: rawData.leader.name.trim(),
          email: rawData.leader.email.trim().toLowerCase(),
          phone: cleanLeaderPhone,
          college: defaultCollege,
          branch: leaderDept,
          department: leaderDept,
          year: rawData.leader.year,
        }
      : undefined,
    members: hasExtraMembers && Array.isArray(rawData.members)
      ? rawData.members.map((m) => {
          const mDept = (m.department || m.branch || leaderDept).trim();
          return {
            name: m.name.trim(),
            email: m.email.trim().toLowerCase(),
            phone: cleanPhoneNumber(m.phone),
            college: (m.college || defaultCollege).trim(),
            branch: mDept,
            department: mDept,
            year: m.year,
          };
        })
      : [],
    termsAccepted: true,
  };

  // 3. Transmit to Express / MongoDB backend
  let res;
  try {
    res = await fetch(`${API_BASE_URL}/registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Registration-Challenge': document.querySelector('input[name="cf-turnstile-response"]')?.value || '',
      },
      body: JSON.stringify(mongoPayload),
    });
  } catch (netErr) {
    console.error('Failed to contact backend:', netErr);
    throw new Error(
      `Unable to reach registration server (${API_BASE_URL}). Please verify your internet connection and try again.`
    );
  }

  const json = await res.json().catch(() => ({}));

  if (!res.ok || !json.success) {
    const errorMsg = json.message || `Server rejected registration (HTTP ${res.status})`;
    throw new Error(errorMsg);
  }

  // Registration successfully stored in MongoDB Atlas!
  const savedData = json.data || {};

  const enrichedData = {
    ...savedData,
    registrationId: savedData.registrationId,
    eventId: savedData.eventId || eventConfig.id,
    eventCode: savedData.eventCode || eventCode,
    eventName: savedData.eventName || eventConfig.name,
    registrationType: isTeam ? 'team' : 'individual',
    teamName: savedData.teamName || rawData.teamName?.trim() || undefined,
    teamSize: isTeam ? (savedData.members?.length ? savedData.members.length + 1 : rawData.teamSize || 1) : 1,
    leader: {
      name: rawData.leader.name.trim(),
      email: rawData.leader.email.trim().toLowerCase(),
      phone: cleanLeaderPhone,
      department: leaderDept,
      branch: leaderDept,
      year: rawData.leader.year,
      college: defaultCollege,
    },
    members: hasExtraMembers && Array.isArray(rawData.members)
      ? rawData.members.map((m) => ({
          name: m.name.trim(),
          email: m.email.trim().toLowerCase(),
          phone: cleanPhoneNumber(m.phone),
          department: (m.department || m.branch || leaderDept).trim(),
          branch: (m.department || m.branch || leaderDept).trim(),
          year: m.year,
          college: (m.college || defaultCollege).trim(),
        }))
      : (savedData.members || []),
    status: savedData.status || 'confirmed',
  };

  invalidateAdminCache('registrations', 'dashboard', 'attendance', 'attendanceStats');
  return { success: true, data: enrichedData, serverConnected: true };
}
