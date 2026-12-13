import React from 'react';
import { createRoot } from 'react-dom/client';
import { RegistrationStatusProvider, useRegistrationStatus } from '../src/contexts/RegistrationStatusContext.jsx';
import { submitRegistration } from '../src/services/registrationService.js';
import { adminLogin, authorizeExport, getAllRegistrations, clearAdminSession, endSession } from '../src/services/adminService.js';
import { registrationWorkbook } from '../src/utils/workbook.js';
import { generatePdf } from '../src/utils/pdfExport.js';
import { unzipSync, strFromU8 } from 'fflate';

function check(condition, message) {
  if (!condition) throw new Error(message);
}

async function run() {
  document.body.append(' start');
  const realFetch = window.fetch;
  const token = 'test.' + btoa(JSON.stringify({ exp: Math.floor(Date.now()/1000) + 900 })) + '.test';
  const row = { registrationId:'TEST-01', eventId:'event-2', eventName:'Synthetic', registrationType:'team',
    teamName:'Sample', teamLeader:{name:'Synthetic', email:'fixture@example.test',phone:'9000000000',
      year:'1',department:'Synthetic',college:'Example'}, members:[], status:'confirmed', createdAt:new Date().toISOString() };
  const response = (data, extra) => Response.json({ success:true, data, ...extra });
  let exports = 0;
  window.fetch = async (url, init = {}) => {
    if (url.startsWith('data:')) return realFetch(url);
    const path = new URL(url, location.origin);
    if (path.pathname.endsWith('/admin/login')) return response({token,admin:{role:'super_admin'}});
    if (path.pathname.endsWith('/registrations') && init.method === 'POST') {
      check(JSON.parse(init.body).teamLeader.email === row.teamLeader.email, 'registration payload');
      check(init.headers['X-Registration-Challenge'] === 'fixture', 'challenge');
      return response({registrationId:row.registrationId});
    }
    check(init.headers.Authorization === 'Bearer ' + token, 'missing authorization');
    if (path.pathname.endsWith('/admin/exports')) exports++;
    if (path.pathname.endsWith('/registrations')) return path.searchParams.has('before')
      ? response([{...row,registrationId:'TEST-02'}]) : response([row], {nextCursor:'a'.repeat(24)});
    return response({});
  };
  const calls = [];
  const mock = window.fetch;
  window.fetch = async url => {
    calls.push(new URL(url, location.origin).pathname);
    return response({ registrationOpen: true, openEventIds: ['event-2'] });
  };
  const container = document.createElement('div');
  const root = createRoot(container);
  const availability = await new Promise(resolve => {
    function Probe() {
      const status = useRegistrationStatus();
      React.useEffect(() => { if (!status.loading) resolve(status); }, [status]);
      return null;
    }
    root.render(React.createElement(RegistrationStatusProvider, null, React.createElement(Probe)));
  });
  root.unmount();
  window.fetch = mock;
  check(calls.length > 0 && calls.every(path => path === '/api/settings/registration'), 'unexpected public fetch');
  check(availability.isEventRegistrationOpen('event-2') && !availability.isEventRegistrationOpen('event-1'), 'availability');
  const receipt = await submitRegistration({teamName:'Sample',leader:row.teamLeader,teamSize:1},
    {id:row.eventId,name:row.eventName,code:'TEST',maxTeamSize:4});
  check(receipt.data.registrationId === row.registrationId,'receipt');
  await adminLogin('admin@example.test','fixture');
  const page = await getAllRegistrations();
  check(page.data.length === 2,'pagination');
  await authorizeExport('xlsx','registration',1);
  const workbook = registrationWorkbook([{ Name:'=1+1', College:'A & B <Team>', Size:2 }]);
  const files = unzipSync(workbook);
  const xml = new DOMParser().parseFromString(strFromU8(files['xl/worksheets/sheet1.xml']), 'application/xml');
  check(!xml.querySelector('parsererror,f') && xml.querySelectorAll('row').length === 2 &&
    xml.querySelectorAll('row')[1].textContent.includes('=1+1A & B <Team>'), 'xlsx');
  const blobs = [];
  URL.createObjectURL = blob => { blobs.push(blob); return 'blob:synthetic'; };
  HTMLAnchorElement.prototype.click = () => {};
  document.addEventListener('click', event => event.preventDefault());
  for (const type of ['registration','participant','event','team','attendance','certificate']) {
    await authorizeExport('pdf',type,1);
    document.body.append(' ' + type);
    await generatePdf(type,{registrations:[row],attendance:[{registrationId:row.registrationId,
      present:true,participantName:'Synthetic',markedAt:row.createdAt}]});
  }
  check(exports === 7 && blobs.length === 6,'export count');
  for (const blob of blobs) check((await blob.slice(0,5).text()) === '%PDF-', 'pdf');
  document.body.append(' storage');
  check(!localStorage.length && !sessionStorage.length && !(await indexedDB.databases()).length, 'storage');
  await endSession();
  clearAdminSession();
  check(await getAllRegistrations().then(()=>false,()=>true),'logout');
}
run().then(() => {document.body.textContent = 'BROWSER_PASS';})
  .catch(error => {document.body.textContent = 'BROWSER_FAIL ' + error.message;})
  .finally(() => navigator.sendBeacon('/done'));
