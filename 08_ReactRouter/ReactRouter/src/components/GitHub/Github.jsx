import { useLoaderData } from "react-router-dom";



export default function Github() {

    const data = useLoaderData();

    return  (
        <>
            <h1 className="bg-gray-600 p-4 m-2 text-center text-white text-xl">Hello Github User: {data.followers}</h1>
            <img className="w-50" src={data.avatar_url} alt="GithubPicture" />
        </>
    )
}

export const githubInfoLoader = async () => {
    const response = await fetch('https://api.github.com/users/AnkitPatel8140')
    if (!response.ok) {
        throw new Response('Unable to load GitHub profile', { status: response.status });
    }
    return response.json()
}
