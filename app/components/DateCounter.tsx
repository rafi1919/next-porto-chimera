'use client'

import { useEffect, useState } from "react";



export default function DateCounter() {
    const [date, setDate] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setDate(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    return (
        <div className="text-2xl font-bold  md:text-readout lg:text-readout text-diamond-900  border-r-2 border-diamond-900 px-2 py-1 md:py-2 lg:px-4 lg:py-2 pr-12">
            {date.getMonth()}.{date.getDate()}
        </div>
    );
}