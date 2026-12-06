// Validation Helpers
// nickname must be a string with 1-15 characters
function cleanNickname(nickname) {
  if (typeof nickname !== "string") return null;
  const name = nickname.trim();
  if (name.length < 1 || name.length > 15) return null;
  return name;
}

// Settings must be a whole number inside its limits
function cleanSetting(value, limits) {
  if (value === undefined) return limits.default;
  if (!Number.isInteger(value)) return null;
  if (value < limits.min || value > limits.max) return null;
  return value;
}

// room name must be a string with 1-20 characters
function cleanRoomName(name) {
  if (typeof name !== "string") return null;
  const cleaned = name.trim();
  if (cleaned.length < 1 || cleaned.length > 20) return null;
  return cleaned;
}

module.exports = {
  cleanNickname,
  cleanSetting,
  cleanRoomName,
};