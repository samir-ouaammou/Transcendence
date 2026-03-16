
export const getUserId = () => {
    if (typeof window !== "undefined")
    {
        const data = localStorage.getItem("user");
        if (data)
        {
            const user = JSON.parse(data);
            return user.id;
        }
    }
    return null;
}