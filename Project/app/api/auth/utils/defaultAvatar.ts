export const defaultAvatar = (username: string) => {
  const firstChar = username.charAt(0).toUpperCase();
  return `https://ui-avatars.com/api/?name=${firstChar}&background=random&size=128`;
};
