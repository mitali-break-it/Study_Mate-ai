const button = document.getElementById("generateBtn");

button.addEventListener("click", async () => {

    const subject = document.getElementById("subject").value;
    const topics = document.getElementById("topic").value;
    const examDate = document.getElementById("examDate").value;
    const hours = document.getElementById("hours").value;
    const level = document.getElementById("level").value;

    console.log("Sending request...");

    try {

        const response = await fetch("/generate-plan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                subject: subject,
                topics: topics,
                examDate: examDate,
                hours: hours,
                level: level
            })
        });

        const text = await response.text();

        console.log("RAW SERVER RESPONSE:", text);

        let data;

        try {
            data = JSON.parse(text);
        } catch (error) {
            throw new Error(
                `Server returned an invalid response (${response.status}): ${text || "empty response"}`
            );
        }

        console.log("Server response:", data);

        if (!response.ok) {
            throw new Error(data.error || "Server error");
        }

        document.getElementById("plan").innerHTML = formatPlan(data.plan);
        document.getElementById("result").style.display = "block";

    } catch (error) {

        console.error("ERROR:", error);
        alert("Error: " + error.message);

    }

});


function formatPlan(text) {

    return text
        .replace(/^### (.*)$/gm, "<h3>$1</h3>")
        .replace(/^## (.*)$/gm, "<h2>$1</h2>")
        .replace(/^# (.*)$/gm, "<h1>$1</h1>")
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/^\* (.*)$/gm, "<li>$1</li>")
        .replace(/^- (.*)$/gm, "<li>$1</li>")
        .replace(/^\d+\.\s(.*)$/gm, "<li>$1</li>")
        .replace(/\n{2,}/g, "</p><p>")
        .replace(/\n/g, "<br>");

}