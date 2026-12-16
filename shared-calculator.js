'use strict';

window.QualionShared = {
  money(value) {
    return new Intl.NumberFormat('sv-SE', {
      style: 'currency',
      currency: 'SEK',
      maximumFractionDigits: 0
    }).format(value || 0);
  },

  rate(value) {
    return new Intl.NumberFormat('sv-SE', {
      maximumFractionDigits: 2
    }).format(value) + '%';
  },

  initAssignment(onChange) {
    const annual = document.getElementById('eAnnualHours');
    const vacation = document.getElementById('eVacationDays');
    const work = document.getElementById('eWorkPercent');
    const calculated = document.getElementById('eCalculatedHours');
    if (!annual || !vacation || !work || !calculated) return;

    const update = () => {
      const annualValue = Math.max(0, Number(annual.value) || 0);
      const vacationValue = Math.max(0, Number(vacation.value) || 0);
      const workValue = Math.min(100, Math.max(0, Number(work.value) || 0));
      const hours = Math.max(0, annualValue - vacationValue * 8) * workValue / 100;
      calculated.value = new Intl.NumberFormat('sv-SE', {
        maximumFractionDigits: 1
      }).format(hours);
      if (typeof onChange === 'function') onChange();
    };

    [annual, vacation, work].forEach(input => input.addEventListener('input', update));
    update();
  },

  initRates(options = {}) {
    const button = document.getElementById('fetchRates');
    if (!button) return;

    const status = document.getElementById('updateStatus');
    const feedback = document.getElementById('fetchRatesFeedback');
    let lastRatesCheckedLabel = '';

    const setStatus = (message, state, feedbackMessage) => {
      if (status) {
        status.className = 'rate-status' + (state ? ' ' + state : '');
        status.textContent = message;
      }
      if (feedback) {
        feedback.className = 'rate-feedback' + (state ? ' ' + state : '');
        feedback.textContent = feedbackMessage;
        feedback.hidden = false;
      }
    };

    button.addEventListener('click', async () => {
      button.disabled = true;
      button.textContent = 'Hämtar...';
      setStatus('Kontrollerar Skatteverket och SCB...', '', 'Kontrollerar...');

      try {
        const response = await fetch('/.netlify/functions/latest-rates', {
          headers: { accept: 'application/json' }
        });
        if (!response.ok) throw new Error('Källorna kunde inte nås');

        const data = await response.json();
        const values = data.values || {};
        const checked = new Date(data.checkedAt);
        const checkedLabel = Number.isNaN(checked.getTime())
          ? ''
          : `Senast kontrollerad mot källorna: ${checked.toLocaleString('sv-SE', {
              dateStyle: 'long',
              timeStyle: 'short'
            })}.`;
        if (checkedLabel) lastRatesCheckedLabel = checkedLabel;

        const updated = [];
        if (values.priceBase) {
          const year = document.getElementById('pbbYear');
          const amount = document.getElementById('pbbValue');
          if (year) year.textContent = String(values.priceBase.year);
          if (amount) amount.textContent = this.money(values.priceBase.amount);
          if (typeof options.updatePriceBaseSourceLink === 'function') {
            options.updatePriceBaseSourceLink(values.priceBase.year);
          }
          updated.push('prisbasbelopp');
        }
        if (values.employerRate) {
          ['eEmployer', 'employer'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
              input.value = String(values.employerRate);
              input.dispatchEvent(new Event('input', { bubbles: true }));
            }
          });
          const chip = document.getElementById('employerRateChip');
          if (chip) chip.textContent = this.rate(values.employerRate);
          updated.push('arbetsgivaravgift');
        }
        if (values.corporateRate) {
          ['eCorporate', 'sCorporate', 'corporateTax'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
              input.value = String(values.corporateRate);
              input.dispatchEvent(new Event('input', { bubbles: true }));
            }
          });
          const chip = document.getElementById('corporateRateChip');
          if (chip) chip.textContent = this.rate(values.corporateRate);
          updated.push('bolagsskatt');
        }
        if (values.pensionTaxRate) {
          ['ePensionTax', 'pensionTax'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
              input.value = String(values.pensionTaxRate);
              input.dispatchEvent(new Event('input', { bubbles: true }));
            }
          });
          const chip = document.getElementById('pensionTaxRateChip');
          if (chip) chip.textContent = this.rate(values.pensionTaxRate);
          updated.push('särskild löneskatt');
        }

        if (typeof options.onUpdated === 'function') options.onUpdated(values);

        const statusMessage = updated.length
          ? `${checkedLabel || 'Värden hämtade från källorna.'} Uppdaterat: ${updated.join(', ')}.`
          : `Inga säkra nya siffror kunde verifieras från källorna. Befintliga värden har behållits. ${checkedLabel}`;
        setStatus(
          statusMessage,
          updated.length ? 'success' : 'error',
          updated.length
            ? `Klart – ${updated.length} ${updated.length === 1 ? 'värde uppdaterades' : 'värden uppdaterades'}`
            : 'Inga nya värden kunde verifieras.'
        );
      } catch (error) {
        setStatus(
          'Uppdateringen misslyckades. Kör sidan via Netlify för automatisk hämtning eller uppdatera manuellt mot de angivna källorna.' +
            (lastRatesCheckedLabel ? ' ' + lastRatesCheckedLabel : ''),
          'error',
          'Uppdateringen misslyckades.'
        );
      } finally {
        button.disabled = false;
        button.textContent = 'Hämta senaste siffrorna';
      }
    });
  }
};
