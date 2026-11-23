
document.addEventListener("DOMContentLoaded", function () {

  const form = document.getElementById("contactForm");

  const modal = new bootstrap.Modal(
    document.getElementById("myModal")
  );

  const fields = [
    "name",
    "firstname",
    "birthday",
    "address",
    "email"
  ];

  // 1. COMPTER LES CARACTERES
  fields.forEach(function (id) {

    const input = document.getElementById(id);

    const count = document.querySelector(
      `[data-count-for="${id}"]`
    );

    function updateCount() {
      count.textContent = `${input.value.length} car.`;
    }

    input.addEventListener("input", updateCount);
    input.addEventListener("change", updateCount);

    updateCount();
  });

  // 2. ACTIVER LE BOUTON GPS
  document.getElementById("gps").addEventListener(
    "click",
    getLocation
  );

  // 3. AFFICHER LA MODAL
  function showModal(title, messages) {

    document.getElementById("modalTitle").textContent =
      title;

    const body = document.getElementById("modalBody");
    body.replaceChildren();

    const list = document.createElement("ul");
    list.className = "mb-0";

    messages.forEach(function (message) {

      const li = document.createElement("li");
      li.textContent = message;
      list.appendChild(li);

    });

    body.appendChild(list);
    modal.show();
  }

  // 4. VERIFIER LA DATE DE NAISSANCE
  function validBirthday(value) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const [year, month, day] =
      value.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day &&
      date <= new Date()
    );
  }

  // 5. VALIDER LE FORMULAIRE
  function validate() {

    const errors = [];

    fields.forEach(function (id) {
      document.getElementById(id)
        .classList.remove("is-invalid");
    });

    function error(id, message) {
      document.getElementById(id)
        .classList.add("is-invalid");

      errors.push(message);
    }

    const textFields = [
      ["name", "Nom"],
      ["firstname", "Prénom"],
      ["address", "Adresse postale"]
    ];

    textFields.forEach(function ([id, label]) {

      const value = document
        .getElementById(id).value.trim();

      if (value.length < 5) {
        error(
          id,
          `${label} : au moins 5 caractères sont nécessaires.`
        );
      }
    });

    const birthday = document
      .getElementById("birthday").value;

    if (!validBirthday(birthday)) {
      error(
        "birthday",
        "Date de naissance : saisissez une date valide, non future."
      );
    }

    const mail = document
      .getElementById("email").value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      error(
        "email",
        "Adresse e-mail : le format n'est pas correct."
      );
    }

    return errors;
  }

  // 6. AFFICHER LE TABLEAU DES CONTACTS
  function displayContactList() {

    const tbody = document.getElementById(
      "contactTableBody"
    );

    tbody.replaceChildren();

    const contacts = contactStore.getList();

    contacts.forEach(function (contact) {

      const tr = document.createElement("tr");

      [
        contact.name,
        contact.firstname,
        contact.date
      ].forEach(function (value) {

        const td = document.createElement("td");
        td.textContent = value;
        tr.appendChild(td);

      });

      // LIEN GOOGLE MAPS
      const addressCell = document.createElement("td");

      const mapLink = document.createElement("a");

      mapLink.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(contact.adress);

      mapLink.target = "_blank";
      mapLink.rel = "noopener noreferrer";
      mapLink.textContent = contact.adress;

      addressCell.appendChild(mapLink);
      tr.appendChild(addressCell);

      // LIEN EMAIL
      const emailCell = document.createElement("td");

      const mailLink = document.createElement("a");

      mailLink.href =
        "mailto:" + encodeURIComponent(contact.mail);

      mailLink.textContent = contact.mail;

      emailCell.appendChild(mailLink);
      tr.appendChild(emailCell);

      tbody.appendChild(tr);

    });

    document.getElementById("emptyMessage").hidden =
      contacts.length !== 0;
  }

  // 7. AJOUTER UN CONTACT
  form.addEventListener("submit", function (event) {

    event.preventDefault();

    const errors = validate();

    if (errors.length > 0) {
      showModal("Erreurs de validation", errors);
      return;
    }

    try {

      contactStore.add(
        document.getElementById("name").value.trim(),
        document.getElementById("firstname").value.trim(),
        document.getElementById("birthday").value,
        document.getElementById("address").value.trim(),
        document.getElementById("email").value.trim()
      );

      displayContactList();

      form.querySelectorAll('input').forEach(item => item.value = "");

      fields.forEach(function (id) {
        document.getElementById(id).dispatchEvent(
          new Event("input")
        );
      });

      showModal(
        "Succès !",
        ["Bravo ! Le contact est sauvegardé."]
      );

    } catch (error) {

      console.error(error);

      showModal(
        "Erreur",
        ["Le navigateur ne peut pas enregistrer les contacts."]
      );

    }
  });

  // 8. SUPPRIMER TOUS LES CONTACTS
  document.getElementById("reset").addEventListener(
    "click",
    function () {

      try {

        contactStore.reset();
        displayContactList();

        showModal(
          "Liste effacée",
          ["Tous les contacts ont été supprimés de ce navigateur."]
        );

      } catch (error) {

        console.error(error);

        showModal(
          "Erreur",
          ["La suppression des contacts a échoué."]
        );

      }
    }
  );

  // 9. AFFICHER LES CONTACTS AU CHARGEMENT
  displayContactList();

});
