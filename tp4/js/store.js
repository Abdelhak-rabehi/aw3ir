
const contactStore = (function () {

  const KEY = "contactList";

  function getList() {
    try {
      const saved = localStorage.getItem(KEY);

      const data = saved
        ? JSON.parse(saved)
        : [];

      return Array.isArray(data) ? data : [];

    } catch (error) {
      console.error("Lecture des contacts impossible :", error);
      return [];
    }
  }

  function add(_name, _firstname, _date, _address, _mail) {

    const contact = {
      name: _name,
      firstname: _firstname,
      date: _date,
      adress: _address,
      mail: _mail
    };

    const list = getList();
    list.push(contact);

    localStorage.setItem(
      KEY,
      JSON.stringify(list)
    );

    return list;
  }

  function reset() {
    localStorage.removeItem(KEY);
    return [];
  }

  return {
    add,
    getList,
    reset
  };

})();
