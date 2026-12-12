const validateData = (user) => {
  const editAllowedFields = [
    "firstName",
    "lastName",
    "gender",
    "age",
    "about",
    "photoUrl",
    "skills",
  ];

  const fields = Object.keys(user);

  if (fields.length === 0) {
    return false;
  }

  return fields.every((field) => editAllowedFields.includes(field));
};

module.exports = validateData;
