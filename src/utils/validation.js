const validator = require("validator");

const validateData = (user) => {
  const allowedFields = [
    "firstName",
    "lastName",
    "gender",
    "age",
    "about",
    "photoUrl",
    "skills",
  ];

  if (!user || typeof user !== "object" || Array.isArray(user)) {
    return false;
  }

  const fields = Object.keys(user);

  if (
    fields.length === 0 ||
    !fields.every((field) => allowedFields.includes(field))
  ) {
    return false;
  }

  if ("firstName" in user) {
    if (
      typeof user.firstName !== "string" ||
      user.firstName.trim().length < 2 ||
      user.firstName.trim().length > 30
    ) {
      return false;
    }
  }

  if ("lastName" in user) {
    if (typeof user.lastName !== "string" || user.lastName.trim().length > 30) {
      return false;
    }
  }

  if ("gender" in user) {
    if (!["male", "female", "others"].includes(user.gender)) {
      return false;
    }
  }

  if ("age" in user) {
    if (
      typeof user.age !== "number" ||
      !Number.isInteger(user.age) ||
      user.age < 18 ||
      user.age > 100
    ) {
      return false;
    }
  }

  if ("about" in user) {
    if (typeof user.about !== "string" || user.about.trim().length > 300) {
      return false;
    }
  }

  if ("photoUrl" in user) {
    if (
      typeof user.photoUrl !== "string" ||
      !validator.isURL(user.photoUrl, {
        protocols: ["http", "https"],
        require_protocol: true,
      })
    ) {
      return false;
    }
  }

  if ("skills" in user) {
    if (
      !Array.isArray(user.skills) ||
      user.skills.length > 15 ||
      !user.skills.every(
        (skill) =>
          typeof skill === "string" &&
          skill.trim().length >= 1 &&
          skill.trim().length <= 30,
      )
    ) {
      return false;
    }

    const normalizedSkills = user.skills.map((skill) =>
      skill.trim().toLowerCase(),
    );

    if (new Set(normalizedSkills).size !== normalizedSkills.length) {
      return false;
    }
  }

  return true;
};

module.exports = validateData;
