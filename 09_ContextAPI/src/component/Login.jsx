import React, { useContext, useState } from "react";
import UserContex from "../context/UserContex";

function Login() {
    const [username, setUsername] = useState("");
    const {setUser} = useContext(UserContex);

    const onSubmit = (e) => {
        e.preventDefault();
        setUser({username});
    };

    return(
        <>
            <input value={username} 
                type="text"
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username" 
            />
            <button
                onClick={onSubmit}>
                    Submit
            </button>
        </>
    )
}

export default Login;