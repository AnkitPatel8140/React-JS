import React, { useContext } from "react";
import UserContex from "../context/UserContex";

function Profile() {
    const {user} = useContext(UserContex);
    if(user == null) return <h1>Provide Username</h1>
    return (
        <>
            <h1>welcome {user.username}</h1>
        </>
    )
}

export default Profile;