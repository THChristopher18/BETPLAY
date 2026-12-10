document.addEventListener("DOMContentLoaded", () => {
  // 1. Menú de 3 rayas (Hamburguesa)
  const menuToggle = document.getElementById("menuToggle");
  const drawerMenu = document.getElementById("drawerMenu");

  if (menuToggle && drawerMenu) {
    menuToggle.addEventListener("click", () => {
      drawerMenu.classList.toggle("open");
    });
  }

  // 2. Lógica del Boletín de Apuesta Combinada (index.html)
  const betslipList = document.getElementById("betslipList");
  const totalOddDisplay = document.getElementById("totalOddDisplay");
  const simpleOddPreview = document.getElementById("simpleOddPreview");
  const stakeInput = document.getElementById("stakeInput");
  const potentialWin = document.getElementById("potentialWin");
  const placeBetBtn = document.getElementById("placeBetBtn");
  const userBalanceEl = document.getElementById("userBalance");

  // Selecciones iniciales para replicar la combinada del boceto (cuota ~4,38)
  let selections = [
    { market: "Resultado Final", pick: "Gana (Alianza Lima)", odd: 3.00 },
    { market: "Total Goles", pick: "Más de 1,5", odd: 1.46 }
  ];

  function formatComma(num) {
    return num.toFixed(2).replace(".", ",");
  }

  function renderBetslip() {
    if (!betslipList) return;

    betslipList.innerHTML = "";
    let combinedOdd = selections.length > 0 ? 1 : 0;

    selections.forEach((item, index) => {
      combinedOdd *= item.odd;

      const div = document.createElement("div");
      div.className = "slip-item";
      div.innerHTML = `
        <div class="slip-item-info">
          <small>${item.market}</small>
          <strong>${item.pick}</strong>
        </div>
        <div class="slip-item-right">
          <span class="slip-odd">${formatComma(item.odd)}</span>
          <button class="remove-pick" data-index="${index}" title="Quitar">✕</button>
        </div>
      `;
      betslipList.appendChild(div);
    });

    const formattedTotal = formatComma(combinedOdd);
    if (totalOddDisplay) totalOddDisplay.textContent = formattedTotal;
    if (simpleOddPreview) simpleOddPreview.textContent = formattedTotal;

    const stake = parseFloat(stakeInput?.value) || 0;
    if (potentialWin) {
      potentialWin.textContent = formatComma(combinedOdd * stake);
    }

    // Eventos para eliminar selección
    document.querySelectorAll(".remove-pick").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt(e.target.getAttribute("data-index"), 10);
        selections.splice(idx, 1);
        syncButtonsState();
        renderBetslip();
      });
    });
  }

  function syncButtonsState() {
    document.querySelectorAll(".odd-box, .ou-row").forEach((btn) => {
      const pick = btn.getAttribute("data-pick");
      const exists = selections.some((s) => s.pick === pick);
      btn.classList.toggle("selected", exists);
    });
  }

  // Click en cuotas de index.html
  document.querySelectorAll(".odd-box, .ou-row").forEach((btn) => {
    btn.addEventListener("click", () => {
      const market = btn.getAttribute("data-market") || "Mercado";
      const pick = btn.getAttribute("data-pick");
      const odd = parseFloat(btn.getAttribute("data-odd"));

      if (!pick || isNaN(odd)) {
        btn.classList.toggle("selected");
        return;
      }

      const existingIdx = selections.findIndex((s) => s.pick === pick);
      if (existingIdx >= 0) {
        selections.splice(existingIdx, 1);
      } else {
        selections.push({ market, pick, odd });
      }

      syncButtonsState();
      renderBetslip();
    });
  });

  if (stakeInput) {
    stakeInput.addEventListener("input", renderBetslip);
  }

  if (placeBetBtn) {
    placeBetBtn.addEventListener("click", () => {
      if (selections.length === 0) {
        alert("Selecciona al menos una cuota para apostar.");
        return;
      }
      const stake = parseFloat(stakeInput.value) || 0;
      let currentBal = parseFloat(userBalanceEl.textContent.replace(",", "."));
      if (stake > currentBal) {
        alert("Saldo insuficiente.");
        return;
      }
      currentBal -= stake;
      userBalanceEl.textContent = currentBal.toFixed(1).replace(".", ",");
      alert(`¡Apuesta combinada realizada por S/ ${formatComma(stake)}!`);
    });
  }

  syncButtonsState();
  renderBetslip();

  // 3. Filtro en principiantes.html
  const filterSelect = document.getElementById("filterSelect");
  if (filterSelect) {
    filterSelect.addEventListener("change", (e) => {
      const val = e.target.value;
      document.querySelectorAll(".combo-card").forEach((card) => {
        if (val === "todas" || card.getAttribute("data-category") === val) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  }

  // 4. Botón CASH en segundoplano.html
  const cashOutBtn = document.getElementById("cashOutBtn");
  const liveBalance = document.getElementById("liveBalance");
  if (cashOutBtn && liveBalance) {
    cashOutBtn.addEventListener("click", () => {
      let current = parseFloat(liveBalance.textContent.replace(",", "."));
      current += 28.5;
      liveBalance.textContent = current.toFixed(1).replace(".", ",");
      cashOutBtn.textContent = "CASH REALIZADO";
      cashOutBtn.disabled = true;
      cashOutBtn.style.opacity = "0.6";
    });
  }
});

// Función global para selección rápida en principiantes.html
function selectPresetCombo(name, odd) {
  alert(`Has elegido la combinada "${name}" con cuota ${odd.toFixed(2).replace(".", ",")}.`);
}