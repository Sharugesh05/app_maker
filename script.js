const SUPABASE_URL =
"https://dtcodhzazbpcoxdpwzpu.supabase.co";

const SUPABASE_KEY =
"sb_publishable_fdcLKQW1fXY4ylSTZBQeUw_V7cuCeIx";

let apps = [];

async function uploadAPK() {

    const appName =
        document.getElementById("appName").value;

    const publisherName =
        document.getElementById("publisherName").value;

    const appDescription =
        document.getElementById("appDescription").value;

    const file =
        document.getElementById("fileInput")
        .files[0];

    if (
        !appName ||
        !publisherName ||
        !appDescription ||
        !file
    ) {
        alert("Fill all fields");
        return;
    }

    const fileName =
        Date.now() + "_" + file.name;

    document.getElementById("status")
        .innerHTML = "Uploading APK...";



    /* UPLOAD APK */

    const uploadResponse = await fetch(
`${SUPABASE_URL}/storage/v1/object/apks/${fileName}`,
        {
            method: "POST",
            headers: {
                apikey: SUPABASE_KEY,
                Authorization:
                    `Bearer ${SUPABASE_KEY}`
            },
            body: file
        }
    );

    if (!uploadResponse.ok) {

        document.getElementById("status")
            .innerHTML =
            "APK Upload Failed ❌";

        return;
    }



    const publicURL =
`${SUPABASE_URL}/storage/v1/object/public/apks/${fileName}`;



    /* SAVE DATA TO DATABASE */

    const dbResponse = await fetch(
`${SUPABASE_URL}/rest/v1/apps`,
        {
            method: "POST",

            headers: {

                apikey: SUPABASE_KEY,

                Authorization:
                    `Bearer ${SUPABASE_KEY}`,

                "Content-Type":
                    "application/json",

                Prefer:
                    "return=minimal"
            },

            body: JSON.stringify([{

                app_name:
                    appName,

                publisher_name:
                    publisherName,

                description:
                    appDescription,

                apk_url:
                    publicURL

            }])
        }
    );



    if (dbResponse.ok) {

        document.getElementById("status")
            .innerHTML =
            "Upload Successful ✅";

        document.getElementById("appName")
            .value = "";

        document.getElementById("publisherName")
            .value = "";

        document.getElementById("appDescription")
            .value = "";

        document.getElementById("fileInput")
            .value = "";

        loadFiles();
    }
    else {

        document.getElementById("status")
            .innerHTML =
            "Database Save Failed ❌";
    }
}



function renderApps(appList) {

    const container =
        document.getElementById("download");

    container.innerHTML = "";

    [...appList]
    .reverse()
    .forEach(app => {

        const card =
            document.createElement("div");

        card.className = "file-card";

        card.innerHTML = `

            <div class="app-icon">
                ${app.app_name
                    .charAt(0)
                    .toUpperCase()}
            </div>

            <h3>
                ${app.app_name}
            </h3>

            <div class="publisher">
                ${app.publisher_name}
            </div>

            <div class="description">
                ${app.description}
            </div>

            <a href="${app.apk_url}"
                target="_blank">

                <button>
                    Download
                </button>

            </a>
        `;

        container.appendChild(card);
    });
}



async function loadFiles() {

    const response = await fetch(
`${SUPABASE_URL}/rest/v1/apps?select=*`,
        {
            method: "GET",

            headers: {

                apikey:
                    SUPABASE_KEY,

                Authorization:
                    `Bearer ${SUPABASE_KEY}`
            }
        }
    );

    apps = await response.json();

    renderApps(apps);
}



function setupSearch() {

    const searchInput =
        document.getElementById("searchInput");

    searchInput.addEventListener(
        "keyup",
        function () {

            const searchText =
                this.value
                .toLowerCase()
                .trim();

            const cards =
                document.querySelectorAll(
                    ".file-card"
                );

            cards.forEach(card => {

                const appName =
                    card.querySelector("h3")
                    .innerText
                    .toLowerCase();

                if (
                    appName.includes(searchText)
                ) {

                    card.style.display =
                        "block";
                }
                else {

                    card.style.display =
                        "none";
                }
            });
        }
    );
}



loadFiles();

setupSearch();