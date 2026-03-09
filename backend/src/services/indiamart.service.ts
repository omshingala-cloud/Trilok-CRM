const INDIAMART_API_URL = 'https://mapi.indiamart.com/wservce/crm/crmListing/v2/';

export async function fetchIndiamartLeads(apiKey: string, startTime: string, endTime: string): Promise<any[]> {
  const params = new URLSearchParams({
    glusr_crm_key: apiKey,
    start_time: startTime,
    end_time: endTime,
  });

  const response = await fetch(`${INDIAMART_API_URL}?${params}`);
  if (!response.ok) throw new Error(`IndiaMart API error: ${response.statusText}`);

  const data = await response.json();
  if (Array.isArray(data)) return data;
  if (data.Response && Array.isArray(data.Response)) return data.Response;
  return [];
}
