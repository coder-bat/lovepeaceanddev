// /llms.txt: a short plain-text guide to the site for AI assistants (llmstxt.org).
import { llmsTxt } from '../components/seo/llms';

export const GET = () => new Response(llmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
