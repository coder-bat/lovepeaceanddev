// /llms-full.txt: every service, price, inclusion, step, guarantee and FAQ as plain text.
import { llmsFullTxt } from '../components/seo/llms';

export const GET = () => new Response(llmsFullTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
