import * as XLSX from 'xlsx';
import { calculateUniqueExternalAttendees } from './dataProcessor';

/**
 * Parse an Excel workbook containing attendee datasets
 * Compatible with the official assignment format and custom uploads.
 * 
 * @param {ArrayBuffer} buffer - Excel binary array buffer
 * @returns {Object} Parsed sheets object
 */
export function parseAttendeeExcel(buffer) {
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const sheetNames = workbook.SheetNames;

  const result = {
    sheetNames,
    event: null,
    targets: [],
    campaigns: [],
    dailyMarketing: [],
    people: [],
    interactions: [],
    registrations: [],
    registrationHistory: [],
    checkins: []
  };

  const getSheetData = (name) => {
    const ws = workbook.Sheets[name];
    if (!ws) return [];
    return XLSX.utils.sheet_to_json(ws, { defval: null });
  };

  // Find matching sheet regardless of case/whitespace
  const findSheet = (target) => {
    return sheetNames.find(s => s.trim().toLowerCase() === target.toLowerCase());
  };

  const eventSheet = findSheet('Event');
  if (eventSheet) result.event = getSheetData(eventSheet)[0] || null;

  const targetsSheet = findSheet('Targets');
  if (targetsSheet) result.targets = getSheetData(targetsSheet);

  const campSheet = findSheet('Campaigns');
  if (campSheet) result.campaigns = getSheetData(campSheet);

  const dailySheet = findSheet('Daily Marketing');
  if (dailySheet) result.dailyMarketing = getSheetData(dailySheet);

  const peopleSheet = findSheet('People');
  if (peopleSheet) result.people = getSheetData(peopleSheet);

  const interactionsSheet = findSheet('Interest and Engagement');
  if (interactionsSheet) result.interactions = getSheetData(interactionsSheet);

  const regsSheet = findSheet('Registrations');
  if (regsSheet) result.registrations = getSheetData(regsSheet);

  const regHistSheet = findSheet('Registration History');
  if (regHistSheet) result.registrationHistory = getSheetData(regHistSheet);

  const checkinsSheet = findSheet('Check-ins');
  if (checkinsSheet) result.checkins = getSheetData(checkinsSheet);

  return result;
}

/**
 * Validate imported dataset for critical integrity criteria
 */
export function validateDatasetIntegrity(parsedData) {
  const issues = [];
  const warnings = [];

  if (!parsedData.campaigns || parsedData.campaigns.length === 0) {
    issues.push('Missing or empty Campaigns sheet.');
  }

  if (!parsedData.people || parsedData.people.length === 0) {
    issues.push('Missing or empty People sheet.');
  }

  if (!parsedData.checkins || parsedData.checkins.length === 0) {
    issues.push('Missing or empty Check-ins sheet.');
  }

  // Check for duplicate PKs in checkins
  if (parsedData.checkins && parsedData.checkins.length > 0) {
    const seenEventIds = new Set();
    let duplicateCheckinCount = 0;
    parsedData.checkins.forEach(c => {
      const eid = c.event_id || c.eventId;
      if (eid) {
        if (seenEventIds.has(eid)) duplicateCheckinCount++;
        else seenEventIds.add(eid);
      }
    });
    if (duplicateCheckinCount > 0) {
      warnings.push(`Detected ${duplicateCheckinCount} duplicate event_id records in Check-ins.`);
    }
  }

  return {
    isValid: issues.length === 0,
    issues,
    warnings
  };
}
