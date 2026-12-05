import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import { PYTHON_ASTRO_URL } from '../services/api';

async function fetchDailyPanchang(lat, lon, tz, dateStr = '') {
    const params = new URLSearchParams({
        lat: String(lat ?? 28.6139),
        lon: String(lon ?? 77.2090),
        tz: String(tz ?? 5.5)
    });
    if (dateStr) params.set('date', dateStr);

    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/panchang/daily?${params.toString()}`,
        `https://pinak-bdvt.onrender.com/api/panchang/daily?${params.toString()}`,
        `/api/panchang/daily?${params.toString()}`
    ];

    let lastError = 'Failed to fetch Brahma Muhurta timings';
    for (const url of endpoints) {
        try {
            const res = await fetch(url);
            if (res.ok) return res.json();
            const txt = await res.text();
            if (txt) lastError = txt;
        } catch {
            // try next endpoint
        }
    }
    throw new Error(lastError);
}

export default function BrahamMuhurtPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedAlarms, setSelectedAlarms] = useState([]);
    const [customAlarm, setCustomAlarm] = useState("");
    const [locationName, setLocationName] = useState("");
    const [selectedDate, setSelectedDate] = useState(() => {
        const d = new Date();
        const tzOffset = d.getTimezoneOffset() * 60000;
        return (new Date(Date.now() - tzOffset)).toISOString().slice(0, 10);
    });
    const [currentLocation, setCurrentLocation] = useState(null);

    const parseTimeStr = (timeStr, baseDateStr = "") => {
        if (!timeStr) return null;
        const [time, modifier] = timeStr.split(' ');
        let [hours, minutes] = time.split(':');
        hours = parseInt(hours, 10);
        if (hours === 12 && modifier === 'AM') hours = 0;
        if (hours < 12 && modifier === 'PM') hours += 12;

        const d = baseDateStr ? new Date(baseDateStr) : new Date();
        d.setDate(d.getDate() + 1);
        d.setHours(hours, parseInt(minutes, 10), 0, 0);
        return d;
    };

    const formatTimeObj = (dateObj) => {
        let hours = dateObj.getHours();
        let minutes = dateObj.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        minutes = minutes < 10 ? '0' + minutes : minutes;
        return hours + ':' + minutes + ' ' + ampm;
    };

    const loadPanchangData = async (lat, lon, tz, locName = "", targetDate = "") => {
        try {
            setLoading(true);
            setError(null);
            if (locName) setLocationName(locName);
            setCurrentLocation({ lat, lon, tz, name: locName });

            const res = await fetchDailyPanchang(lat, lon, tz, targetDate);
            setData(res);

            if (res?.muhurtas?.next_brahma_muhurta) {
                const bm = res.muhurtas.next_brahma_muhurta;
                const startTime = parseTimeStr(bm.start, targetDate);
                const endTime = parseTimeStr(bm.end, targetDate);
                if (startTime && endTime) {
                    setSelectedAlarms([formatTimeObj(startTime)]);
                }
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const getFallbackLocation = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const urlLat = urlParams.get('lat');
            const urlLon = urlParams.get('lon');
            const urlTz = urlParams.get('tz');

            let name = "";
            let lat = urlLat ? parseFloat(urlLat) : NaN;
            let lon = urlLon ? parseFloat(urlLon) : NaN;
            let tz = urlTz ? parseFloat(urlTz) : 5.5;

            if (Number.isNaN(lat) || Number.isNaN(lon)) {
                lat = 28.6139;
                lon = 77.2090;
                tz = 5.5;
                name = "New Delhi, India";
                try {
                    const savedData = localStorage.getItem('worksheetData');
                    if (savedData) {
                        const parsed = JSON.parse(savedData);
                        if (parsed.basic_details) {
                            lat = parsed.basic_details.lat || lat;
                            lon = parsed.basic_details.lon || lon;
                            tz = (new Date().getTimezoneOffset() / -60.0);
                            name = parsed.basic_details.location_name || name;
                        }
                    }
                } catch {
                    // ignore
                }
            } else {
                name = "Report Location";
            }
            return { lat, lon, tz, name };
        };

        if (!currentLocation) {
            const fallback = getFallbackLocation();
            loadPanchangData(fallback.lat, fallback.lon, fallback.tz, fallback.name, selectedDate);
        } else {
            loadPanchangData(currentLocation.lat, currentLocation.lon, currentLocation.tz, currentLocation.name, selectedDate);
        }
    }, [selectedDate]);

    const handleToggleAlarm = (time) => {
        if (selectedAlarms.includes(time)) {
            setSelectedAlarms(selectedAlarms.filter(t => t !== time));
        } else {
            setSelectedAlarms([...selectedAlarms, time]);
        }
    };

    const handleUseCurrentLocation = () => {
        if (!("geolocation" in navigator)) {
            alert("Geolocation is not supported by your browser.");
            return;
        }

        setLoading(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;

                    let locName = "Current Device Location";
                    try {
                        const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
                        const geoData = await geoRes.json();
                        if (geoData && geoData.display_name) {
                            locName = geoData.display_name;
                        }
                    } catch {
                        // keep fallback name
                    }

                    setLocationName(locName);
                    const currentTz = (new Date().getTimezoneOffset() / -60.0);
                    loadPanchangData(lat, lon, currentTz, locName, selectedDate);
                } catch (err) {
                    setError(err.message);
                    setLoading(false);
                }
            },
            () => {
                setLoading(false);
                alert("Could not get your location. Please ensure location services are enabled.");
            },
            { timeout: 10000 }
        );
    };

    const handleAddCustomAlarm = () => {
        if (!customAlarm) return;
        const match = customAlarm.match(/^(0?[1-9]|1[0-2]):[0-5][0-9]\s*(AM|PM)$/i);
        if (!match) {
            alert("Please use format HH:MM AM/PM");
            return;
        }

        let [timePart, modifier] = customAlarm.toUpperCase().split(/\s+/);
        if (!modifier) {
            const ampmMatch = customAlarm.toUpperCase().match(/(AM|PM)/);
            if (ampmMatch) {
                modifier = ampmMatch[0];
                timePart = customAlarm.toUpperCase().replace(modifier, '').trim();
            }
        }
        let [hh, mm] = timePart.split(':');
        hh = hh.padStart(2, '0');
        const timeStr = `${hh}:${mm} ${modifier}`;

        const bmNext = data?.muhurtas?.next_brahma_muhurta;
        if (bmNext) {
            const startObj = parseTimeStr(bmNext.start, selectedDate);
            const endObj = parseTimeStr(bmNext.end, selectedDate);
            const customObj = parseTimeStr(timeStr, selectedDate);

            if (startObj && endObj && customObj) {
                if (customObj < startObj || customObj > endObj) {
                    alert("Select a Time Between Brahma Muhurta Time");
                    return;
                }
            }
        }

        if (!selectedAlarms.includes(timeStr)) {
            setSelectedAlarms([...selectedAlarms, timeStr]);
        }
        setCustomAlarm("");
    };

    const generateICS = () => {
        if (selectedAlarms.length === 0) {
            alert("Please select at least one time for the alarm.");
            return;
        }

        let icsData = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//VedicAstrologyApp//BrahmaMuhurta//EN\n";

        selectedAlarms.forEach((timeStr, idx) => {
            const dateObj = parseTimeStr(timeStr, selectedDate);
            if (!dateObj) return;

            const dtstart = dateObj.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
            const dtend = new Date(dateObj.getTime() + 10 * 60000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

            icsData += "BEGIN:VEVENT\n";
            icsData += `UID:brahmamuhurta-${idx}-${Date.now()}@vedic.app\n`;
            icsData += `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z\n`;
            icsData += `DTSTART:${dtstart}\n`;
            icsData += `DTEND:${dtend}\n`;
            icsData += `SUMMARY:Brahma Muhurta Awakening\n`;
            icsData += `DESCRIPTION:It's time for Brahma Muhurta. Spiritual practice is highly recommended now.\n`;
            icsData += "BEGIN:VALARM\n";
            icsData += "ACTION:DISPLAY\n";
            icsData += "DESCRIPTION:Brahma Muhurta Reminder\n";
            icsData += "TRIGGER:-PT0M\n";
            icsData += "END:VALARM\n";
            icsData += "END:VEVENT\n";
        });

        icsData += "END:VCALENDAR";

        const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = 'BrahmaMuhurta_Alarms.ics';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const bmToday = data?.muhurtas?.brahma_muhurta;
    const bmNext = data?.muhurtas?.next_brahma_muhurta;

    const suggestedTimes = [];
    if (bmNext) {
        const start = parseTimeStr(bmNext.start, selectedDate);
        const end = parseTimeStr(bmNext.end, selectedDate);
        if (start && end) {
            let curr = new Date(start);
            while (curr <= end) {
                suggestedTimes.push(formatTimeObj(curr));
                curr = new Date(curr.getTime() + 12 * 60000);
            }
        }
    }

    const allDisplayTimes = [...suggestedTimes];
    selectedAlarms.forEach(t => {
        if (!allDisplayTimes.includes(t)) {
            allDisplayTimes.push(t);
        }
    });
    allDisplayTimes.sort((a, b) => parseTimeStr(a, selectedDate) - parseTimeStr(b, selectedDate));

    const isToday = selectedDate === (new Date(Date.now() - new Date().getTimezoneOffset() * 60000)).toISOString().slice(0, 10);

    return (
        <div className="min-h-screen flex flex-col bg-slate-900 text-white font-serif">
            <Navigation />

            <div className="mt-[68px] sm:mt-[76px] flex-1 p-4 sm:p-8 relative overflow-hidden">
                {/* Video Background */}
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover z-0"
                >
                    <source src="/deities/brahammuhurt1.mp4" type="video/mp4" />
                </video>

                {/* Subtle overlay */}
                <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[2px] z-0"></div>

                <div className="max-w-4xl mx-auto relative z-10">
                    {/* Top Controls Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
                        <div className="flex items-center gap-3 bg-slate-800/80 p-2 pl-4 rounded-full border border-orange-500/30 shadow-lg">
                            <label className="text-orange-200 text-sm font-bold uppercase tracking-widest cursor-pointer" htmlFor="datePicker">Date</label>
                            <input
                                id="datePicker"
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="bg-transparent text-orange-400 font-bold text-sm outline-none cursor-pointer"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={handleUseCurrentLocation}
                            className="bg-slate-800/80 hover:bg-slate-700 text-orange-100 border border-orange-500/30 px-4 py-2 rounded-full font-bold text-sm shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                        >
                            <span>📍</span> Use Device Location
                        </button>
                    </div>

                    <div className="text-center mb-10">
                        <h1 className="text-4xl sm:text-5xl font-black text-orange-400 mb-3 italic">Brahma Muhurta</h1>
                        <p className="text-lg sm:text-xl text-orange-200/80">The Creator&apos;s Hour for Spiritual Awakening</p>
                        {locationName && (
                            <p className="mt-4 text-base sm:text-lg text-orange-100 bg-slate-800/60 inline-block px-4 py-1.5 rounded-full border border-slate-700">
                                📍 {locationName}
                            </p>
                        )}
                    </div>

                    {loading ? (
                        <div className="py-20 text-center text-orange-400 animate-pulse text-2xl">
                            Calculating Brahma Muhurta...
                        </div>
                    ) : error ? (
                        <div className="bg-red-950/80 border border-red-500/40 text-red-200 p-6 rounded-2xl text-center">
                            Error: {error}
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                                <div className="bg-slate-800/60 p-8 rounded-3xl border border-orange-500/20 shadow-2xl backdrop-blur-sm">
                                    <div className="text-orange-100 text-sm font-bold uppercase tracking-widest mb-2">
                                        {isToday ? "Today's Window" : "Selected Date"}
                                    </div>
                                    <div className="text-3xl sm:text-4xl font-black text-white mb-2">
                                        {bmToday ? `${bmToday.start} - ${bmToday.end}` : 'N/A'}
                                    </div>
                                    <div className="text-slate-300 text-sm">{isToday ? "Ended for today" : selectedDate}</div>
                                </div>

                                <div className="bg-gradient-to-br from-orange-600/25 to-red-900/45 p-8 rounded-3xl border border-orange-500/50 shadow-[0_0_50px_rgba(249,115,22,0.2)] backdrop-blur-sm">
                                    <div className="text-orange-200 text-sm font-bold uppercase tracking-widest mb-2">
                                        {isToday ? "Tomorrow's Window" : "Next Day"}
                                    </div>
                                    <div className="text-3xl sm:text-4xl font-black text-white mb-2">
                                        {bmNext ? `${bmNext.start} - ${bmNext.end}` : 'N/A'}
                                    </div>
                                    <div className="text-orange-200/80 text-sm">Upcoming Morning</div>
                                </div>
                            </div>

                            <div className="bg-slate-800/80 p-6 sm:p-8 rounded-3xl border border-slate-700 shadow-xl">
                                <h2 className="text-2xl font-bold text-orange-400 mb-4 flex items-center gap-3">
                                    <span>⏰</span> Set Awakening Alarms
                                </h2>
                                <p className="text-slate-300 mb-6 font-sans text-sm sm:text-base">
                                    Select multiple times within {isToday ? "tomorrow's" : "the next day's"} Brahma Muhurta to create a calendar event with alarms.
                                </p>

                                <div className="flex flex-wrap gap-3 mb-8 font-sans">
                                    {allDisplayTimes.map((time, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => handleToggleAlarm(time)}
                                            className={`px-5 py-2.5 rounded-full font-bold transition-all cursor-pointer ${selectedAlarms.includes(time)
                                                ? 'bg-orange-500 text-white shadow-[0_0_15px_rgba(249,115,22,0.5)]'
                                                : 'bg-slate-700/60 text-slate-200 border border-slate-600 hover:bg-slate-700'
                                                }`}
                                        >
                                            {time}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex flex-wrap gap-3 mb-8 font-sans">
                                    <input
                                        type="text"
                                        placeholder="e.g. 04:45 AM"
                                        value={customAlarm}
                                        onChange={(e) => setCustomAlarm(e.target.value)}
                                        className="bg-slate-900 border border-slate-600 rounded-full px-6 py-3 text-white focus:outline-none focus:border-orange-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddCustomAlarm}
                                        className="bg-slate-700 text-white px-6 py-3 rounded-full font-bold hover:bg-slate-600 cursor-pointer"
                                    >
                                        Add Custom Time
                                    </button>
                                </div>

                                <div className="border-t border-slate-700 pt-6 flex flex-wrap justify-between items-center gap-4 font-sans">
                                    <div className="text-slate-300">
                                        Selected Alarms: <span className="text-orange-400 font-bold">{selectedAlarms.length}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={generateICS}
                                        className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-8 py-3.5 rounded-full font-black text-base sm:text-lg shadow-lg hover:shadow-orange-500/50 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                                    >
                                        Download Alarms (.ics)
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
