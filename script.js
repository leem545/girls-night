
// ==============================
// PARTY INFORMATION
// ==============================

const party = {
    title: "New Year Pajama Party",
    date: "January 1st, 2027",
    time: "3:00 PM",
    location: "Wonnie's",

    // 자동 RSVP 수집 서비스를 연결할 경우
    // 아래에 Formspree 등의 endpoint URL을 입력
    formEndpoint: ""
};


// ==============================
// RSVP FORM
// ==============================

const form = document.getElementById("rsvp-form");
const result = document.getElementById("rsvp-result");
const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");
const shareButton = document.getElementById("share-rsvp");
const editButton = document.getElementById("edit-rsvp");

let currentResponse = null;

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document
        .getElementById("guest-name")
        .value.trim();

    const attendance = document
        .querySelector('input[name="attendance"]:checked')
        .value;

    const message = document
        .getElementById("guest-message")
        .value.trim();

    if (!name) {
        alert("Please enter your name.");
        return;
    }

    currentResponse = {
        name: name,
        attendance: attendance,
        message: message
    };

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    // Optional online RSVP collection

    if (party.formEndpoint) {

        try {

            const response = await fetch(
                party.formEndpoint,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify(currentResponse)
                }
            );

            if (!response.ok) {
                throw new Error("Submission failed");
            }

        } catch (error) {

            alert(
                "Your RSVP couldn't be sent. Please try again."
            );

            submitButton.disabled = false;
            return;
        }
    }

    // Save response on guest's device

    try {
        localStorage.setItem(
            "pajama-party-rsvp",
            JSON.stringify(currentResponse)
        );
    } catch (error) {
        // RSVP can still be shared without local storage.
    }

    if (attendance === "Yes") {

        resultTitle.textContent =
            "YAY, " + name.toUpperCase() + "!";

        resultMessage.textContent =
            "Can't wait to see you in your PJs! ♡";

    } else {

        resultTitle.textContent = "WE'LL MISS YOU!";

        resultMessage.textContent =
            "Thanks for letting us know, " + name + ".";
    }

    if (!party.formEndpoint) {

        resultMessage.textContent +=
            " Share your RSVP with Wonnie below.";
    }

    form.hidden = true;
    result.hidden = false;
    submitButton.disabled = false;
});


// ==============================
// SHARE RSVP
// ==============================

shareButton.addEventListener("click", async function() {

    if (!currentResponse) return;

    const responseText = [
        "New Year Pajama Party — RSVP",
        "",
        "Name: " + currentResponse.name,
        "Attending: " + currentResponse.attendance,
        "Message: " + (currentResponse.message || "—")
    ].join("\n");

    if (navigator.share) {

        try {

            await navigator.share({
                title: "Pajama Party RSVP",
                text: responseText
            });

        } catch (error) {

            if (error.name !== "AbortError") {
                window.prompt("Copy your RSVP:", responseText);
            }
        }

    } else {

        try {

            await navigator.clipboard.writeText(responseText);

            shareButton.textContent = "COPIED! ♡";

        } catch (error) {

            window.prompt("Copy your RSVP:", responseText);
        }
    }
});


// ==============================
// EDIT RESPONSE
// ==============================

editButton.addEventListener("click", function() {

    result.hidden = true;
    form.hidden = false;

    shareButton.textContent = "SHARE RSVP";
});


// ==============================
// RESTORE PREVIOUS RESPONSE
// ==============================

try {

    const saved = localStorage.getItem("pajama-party-rsvp");

    if (saved) {

        const previousResponse = JSON.parse(saved);

        document.getElementById("guest-name").value =
            previousResponse.name || "";

        document.getElementById("guest-message").value =
            previousResponse.message || "";

        const option = Array.from(
            document.querySelectorAll('input[name="attendance"]')
        ).find(function(input) {
            return input.value === previousResponse.attendance;
        });

        if (option) option.checked = true;
    }

} catch (error) {
    // Ignore unavailable local storage.
}


// ==============================
// ADD TO CALENDAR
// ==============================

document
    .getElementById("calendar-button")
    .addEventListener("click", function() {

        const now = new Date()
            .toISOString()
            .replace(/[-:]/g, "")
            .replace(/\.\d{3}/, "");

        const calendarData = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Wonnie//Pajama Party//EN",
            "BEGIN:VEVENT",
            "UID:pajama-party-2027@wonnie",
            "DTSTAMP:" + now,
            "DTSTART:20270101T200000Z",
            "SUMMARY:New Year Pajama Party",
            "LOCATION:Wonnie's",
            "DESCRIPTION:Bring pajamas\\, three small gifts\\, and swap items.",
            "END:VEVENT",
            "END:VCALENDAR"
        ].join("\r\n");

        const blob = new Blob(
            [calendarData],
            { type: "text/calendar;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "pajama-party.ics";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(function() {
            URL.revokeObjectURL(url);
        }, 1000);
    });
