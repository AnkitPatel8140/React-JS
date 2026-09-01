import React from 'react'
import image1 from '../assets/image1.jpeg'

function Card(props) {
    console.log(props);
    let name = props.name;
    return (
        <>
            <div class="flex flex-col gap-2 p-8 sm:flex-row sm:items-center sm:gap-6 sm:py-4 ...">
                <img class="mx-auto block h-24 rounded-full sm:mx-0 sm:shrink-0" src={image1} alt="image not found" />
                <div class="space-y-2 text-center sm:text-left">
                <div class="space-y-0.5">
                    <p class="text-lg font-semibold text-black">{name}</p>
                    <p class="font-medium text-gray-500">Product Engineer</p>
                </div>
                <button class="border-purple-200 text-purple-600 hover:border-transparent hover:bg-purple-600 hover:text-white active:bg-purple-700 ...">
                    Message
                </button>
                </div>
            </div>
        </>
    )
}

export default Card