import { makeEnquiryHandler } from '../../../lib/enquiries.mjs';
import { saveLead } from '../../../lib/db.mjs';
import { notifyTeam } from '../../../lib/notifications.mjs';

export const runtime = 'nodejs';
export const POST = makeEnquiryHandler({save:saveLead, notify:notifyTeam});
