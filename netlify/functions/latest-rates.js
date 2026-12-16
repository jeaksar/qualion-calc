const sources = [
  "https://www.skatteverket.se/foretag/arbetsgivare",
  "https://www.skatteverket.se/foretag/drivaforetag/foretagsformer/aktiebolag.4.5c13cb6b1198121ee8580002546.html",
  "https://www.skatteverket.se/foretag/arbetsgivare/arbetsgivaravgifterochskatteavdrag/arbetsgivaravgifter.4.233f91f71260075abe8800020817.html",
  "https://www.scb.se/hitta-statistik/statistik-efter-amne/priser-och-ekonomiska-tendenser/priser/konsumentprisindex-kpi/"
];
const scbQueryUrl = "https://api.scb.se/OV0104/v1/doris/sv/ssd/PR/PR0101/PR0101E/Basbeloppet";

function textFromHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#160;/gi, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ");
}

function uniquePages(results) {
  return results.map((result) => result.status === "fulfilled" ? textFromHtml(result.value) : "").join(" ");
}

exports.handler = async () => {
  try {
    const responses = await Promise.allSettled(sources.map(async (url) => {
      const response = await fetch(url, {
        headers: { "user-agent": "ConsultantCostCalculator/1.0" },
        signal: AbortSignal.timeout(12000)
      });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return await response.text();
    }));

    const text = uniquePages(responses);
    const now = new Date();
    const currentYear = now.getFullYear();
    const values = {};
    const sourcesChecked = sources.length - responses.filter((r) => r.status === "rejected").length;

    try {
      const scbResponse = await fetch(scbQueryUrl, {
        method: "POST",
        headers: { "content-type": "application/json", "user-agent": "ConsultantCostCalculator/1.0" },
        body: JSON.stringify({
          query: [
            { code: "ContentsCode", selection: { filter: "item", values: ["PR0101A1"] } },
            { code: "Tid", selection: { filter: "top", values: ["2"] } }
          ],
          response: { format: "json" }
        }),
        signal: AbortSignal.timeout(12000)
      });
      if (scbResponse.ok) {
        const scbData = await scbResponse.json();
        const latest = (scbData.data || [])
          .map((row) => ({ year: Number(row.key && row.key[0]), amount: Number(row.values && row.values[0]) }))
          .filter((row) => Number.isFinite(row.year) && Number.isFinite(row.amount))
          .sort((a, b) => b.year - a.year)[0];
        if (latest && latest.year >= 2025 && latest.amount >= 40000 && latest.amount <= 100000) {
          values.priceBase = latest;
        }
      }
    } catch (_) {}

    const pbbMatch = text.match(/\b(202[5-9]|2030)\b.{0,180}?(?:prisbasbelopp|prisbasbeloppet)[^\d]{0,40}([\d][\d\s]{4,7})/i)
      || text.match(/(?:prisbasbelopp|prisbasbeloppet).{0,180}?\b(202[5-9]|2030)\b.{0,40}?([\d][\d\s]{4,7})/i);
    if (pbbMatch) {
      const year = Number(pbbMatch[1].length === 4 ? pbbMatch[1] : pbbMatch[2]);
      const amountText = pbbMatch[1].length === 4 ? pbbMatch[2] : pbbMatch[1];
      const amount = Number(String(amountText).replace(/\D/g, ""));
      if (amount >= 40000 && amount <= 100000) {
        values.priceBase = { year, amount };
      }
    }

    const employer = text.match(/31[,.]42\s*(?:%|procent)/i);
    if (employer) values.employerRate = 31.42;

    const corporate = text.match(/20[,.]6\s*(?:%|procent)/i);
    if (corporate) values.corporateRate = 20.6;

    const pensionTax = text.match(/24[,.]26\s*(?:%|procent)/i);
    if (pensionTax) values.pensionTaxRate = 24.26;

    return {
      statusCode: 200,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      body: JSON.stringify({
        checkedAt: now.toISOString(),
        year: currentYear,
        sourcesChecked,
        sources,
        values
      })
    };
  } catch (error) {
    return {
      statusCode: 503,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ error: "Källorna kunde inte hämtas.", detail: String(error.message || error) })
    };
  }
};
