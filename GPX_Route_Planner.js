    ///////////////////////////////
    // GPX ROUTE PLANNER library //
    ///////////////////////////////


    //**************************
    // CONSTANTS AND VARIABLES *
    //**************************

    // Custom namespace
    const RP_NS = "https://patrickmarie.dev/ns/routeplanner/extensions";

    // Colors used to draw the route stages
    let colors = { 
        blue: {
            light: '#4BA4F7',
            deep: '#274BF5'
        },
        green: {
            light: '#00cc33',
            deep: '#009933'
        },
        red: {
            light: '#ff6666',
            deep:  '#e53935'
        },
        purple: {
            light: '#d070ff',
            deep: '#b030ff'
        },
        brown: {
            light: '#c28557',
            deep:  '#8c4a19'
        },
        pink: {
            light: '#e88aa9',
            deep:  '#cc5c7b'
        },
        grey: {
            light: '#a8a8a8',
            deep:  '#7a7a7a'
        }
    }

    // Weights used to draw the route stages
    let routeWeights = {
        editRoute: 4,   // Stage sections in edit mode
        neRoute: 4      // Stage sections in non edit mode
    }

    // Point sizes used to draw the route
    let markerSize = {
        invisible: 0,   // Invisible point
        small: 5,       // Small size point
        medium: 7,      // Medium size point
        large: 9       // Large size point
    }

    // Stages
    let stages = [];

    // Remarkable places
    let interestPlaces = [];

    // Events registered for the document and for the map
    let documentEvtList = [];
    let docLocFindEvtList = [];
    let mapEvtList = [];
    
    // Context variables
    let context = {
        addrPop: null,                  // Address popup
        altPop: null,                   // Altitude popup
        baseMap: null,                  // Base map style
        clickTimeout: null,             // Timeout used to distinguish simple clicks from double clicks
        cursorIsOutsideDocument: false,
        editedIntPl: null,              // Currently edited interest place
        editedStage: null,              // Currently edited stage
        exactMarker: null,              // Used to mark exact coordinates entered after coordinates search
        foundMarker: null,              // Used to mark nearest OSM known object after location search
        foundPolygon: null,             // Used to highlight area around nearest OSM known object after location search
        geolocationDisplayed: true,     // 
        geolocControl: null,            // Control hosting the geolocation function
        globalInfoControl: null,        // Control hosting the global information about the route
        hideNonEdited: false,           // When set and when a stage is edited, the other stages are hidden
        initializationInProcess: true,  // Initialization in process
        intPlDefaultColor: null,        // Default color used to plot interest places
        language: 'EN',                 // Language to be used for the UI (English or French)
        locationFinderDisplayed: true,  // 
        locFinderControl: null,         // Control hosting the location finder function
        measurementUnits: 'ME',         // Measurement units to work with (by default, metric units)
        menuControl: null,              // Control hosting the menu: option selectors and list of commands
        menuDisplayed: true,            // 
        mouseCoordinates: null,         // Current mouse coordinates on the map
        mouseCoordControl: null,        // Control hosting latitude and longitude of the mouse cursor on the map
        mouseEvent: null,               // Last mouse event
        operationInProcess: false,      // Flag: operation such as save, load or set name in process
        routeProfileChart: null,        // Route profile diagram
        routeProfileChartPoints: null,
        routeProfileChartRevIdx: null,
        routeProfileControl: null,      // Control hosting the route profile diagram
        routeProfileIndexes: null,      // Used to build route profile chart
        routeProfileMapMarker: null,    // Marker added on map when hovering on a route profile curve
        routerProfile: null,            // Router profile
        settingsBtnActivated: null,     // Settings button must be activated only once
        smallerIcons: false,            // Use smaller icons for stage start end end
        spannedCommand: false,          // Flag: commands spanned or not in the menu
        stageDefaultColor: null,        // Default color used to plot stages
        stageNRouteDataDisplayed: true, // 
        stageNRouteProfileDisplayed: true, // 
        stageProfileChart: null,        // Stage profile diagram
        stageProfileChartPoints: null,
        stageProfileChartRevIdx: null,
        stageProfileControl: null,      // Control hosting the stage profile diagram
        stageProfileIndexes: null,      // Used to build stage profile chart
        stageProfileMapMarker: null,    // Marker added on map when hovering on a stage profile curve
        suppressNextClick: false,       // Flag used not to take into account next click
        userLocationMarker: null,       // Used to display the user's position after geolocalization
        userAccuracyCircle: null        // Also used to display the user's position after geolocalization
    };

    // OpenTopoMap tile layer
    const otmTL = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        maxZoom: 15,
        attribution:
            'Map data: &copy; OpenStreetMap contributors, SRTM | ' +
            'Map style: &copy; OpenTopoMap (CC-BY-SA)'
    });

    // OpenStreetMap tile layer
    const osmTL = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    });

    // OpenStreetMap tile layer
    const osmfrTL = L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
	    maxZoom: 20,
	    attribution: '&copy; OpenStreetMap France | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });

    // Waymarked trails - Hiking
    const wmt_hiking = L.tileLayer('https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png', {
	    maxZoom: 18,
	    attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Map style: &copy; <a href="https://waymarkedtrails.org">waymarkedtrails.org</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
    });

    // Thunderforest outdoors - Hiking
    const thunder_out = L.tileLayer('https://api.thunderforest.com/outdoors/{z}/{x}/{y}{r}.png?apikey=a77fe180fb614588b28384de71330390', {
    	attribution: '&copy; <a href="http://www.thunderforest.com/">Thunderforest</a>, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
	    apikey: '<your apikey>',
	    maxZoom: 22
    });

    // Waymarked trails - Cycling
    const wmt_cycling = L.tileLayer('https://tile.waymarkedtrails.org/cycling/{z}/{x}/{y}.png', {
	    maxZoom: 18,
	    attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Map style: &copy; <a href="https://waymarkedtrails.org">waymarkedtrails.org</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
    });

    // CyclOSM - Cycling
    const cyclOSM = L.tileLayer('https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png', {
	    maxZoom: 20,
	    attribution: '<a href="https://github.com/cyclosm/cyclosm-cartocss-style/releases" title="CyclOSM - Open Bicycle render">CyclOSM</a> | Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });

    // Aerial views tile layer
    const esriTL = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics'
    });

    // Base map styles
    const baseMaps = {
        otm: otmTL,
        osm: osmTL,
        osmfr: osmfrTL,
        hiking: wmt_hiking,
        hiking2: thunder_out,
        cycling: wmt_cycling,
        cycling2: cyclOSM,
        esri: esriTL
    };

    // Base map style labels
    const baseMapLabels = {
        EN: {
            otm: "Topographic (OpenTopoMap)",
            osm: "General Map (OSM Mapnik)",
            osmfr: "General Map (OSM French)",
            hiking: "Hiking Trails (WMT Hiking)",
            hiking2: "Hiking Trails (TF Outdoors)",
            cycling: "Cycling Routes (WMT Cycling)",
            cycling2: "Cycling Routes (CyclOSM)",
            esri: "Satellite Imagery (Esri)"
        },
        FR: {
            otm: "Topographique (OpenTopoMap)",
            osm: "Généraliste (OSM Mapnik)",
            osmfr: "Généraliste (OSM français)",
            hiking: "Sentiers de randonnée (WMT Hiking)",
            hiking2: "Sentiers de randonnée (TF Outdoors)",
            cycling: "Itinéraires cyclo (WMT Cycling)",
            cycling2: "Itinéraires cyclo (CyclOSM)",
            esri: "Images satellite (Esri)"
        }
    };

    // Router profiles
    const routerProfiles = {
        'hiking-beta': ['hiking-beta'],
        'hiking-mountain': ['hiking-mountain'],
        'trekking': ['trekking'],
        'trekking-safe': ['trekking', 'avoid_unsafe'],
        'trekking-cycloroutes-safe': ['trekking', 'avoid_unsafe', 'stick_to_cycleroutes'],
        'fastbike': ['fastbike'],
        'fastbike-lowtraffic': ['fastbike-lowtraffic'],
        'fastbike-verylowtraffic': ['fastbike-verylowtraffic'],
        'gravel': ['gravel'],
        'mtb': ['mtb'],
        'car-fast': [],
        'car-short': ['shortest: true'],
        'car-no-motorway': ['use_highways: 0'],
        'car-no-toll': ['use_tolls: 0'],
        'crow': null
        // 'trekking-cycloroutes-safe-paved': ['trekking', 'avoid_unsafe', 'stick_to_cycleroutes', 'avoid_unpaved'],
        // (ruled out because 'avoid_unpaved' option does not seem to be supported by "https://brouter.de/brouter")
    };

    // Router profiles labels (english)
    const routerProfilesEnLabels = {
        "Hiking": "hiking-beta",
        "Hiking (rugged terrain)": "hiking-mountain",
        "Cycle touring": "trekking",
        "Cycle touring (safety)": "trekking-safe",
        "Cycle touring (safety & cycle routes)": "trekking-cycloroutes-safe",
        "Road cycling (fast)": "fastbike",
        "Road cycling (low traffic)": "fastbike-lowtraffic",
        "Road cycling (very low traffic)": "fastbike-verylowtraffic",
        "Gravel": "gravel",
        "Mountain biking": "mtb",
        "Car (fastest way)": "car-fast",
        "Car (shortest way)": "car-short",
        "Car (avoid motorways)": "car-no-motorway",
        "Car (avoid tolls)": "car-no-toll",
        "-- crow --": "crow"
    };

    // Router profiles labels (french)
    const routerProfilesFrLabels = {
        "Randonnée pédestre": "hiking-beta",
        "Randonnée pédestre (accidenté)": "hiking-mountain",
        "Cyclotourisme": "trekking",
        "Cyclotourisme (sécurité)": "trekking-safe",
        "Cyclotourisme (sécurité & véloroutes)": "trekking-cycloroutes-safe",
        "Cyclisme sur route (rapide)": "fastbike",
        "Cyclisme sur route (trafic bas)": "fastbike-lowtraffic",
        "Cyclisme sur route (trafic très bas)": "fastbike-verylowtraffic",
        "Gravel": "gravel",
        "VTT": "mtb",
        "Automobile (chemin le plus rapide)": "car-fast",
        "Automobile (chemin le plus court)": "car-short",
        "Automobile (éviter les autoroutes)": "car-no-motorway",
        "Automobile (éviter les péages)": "car-no-toll",
        "-- vol d\'oiseau --": "crow"
    };

    // Router profile smoothing distances
    const routerSmoothingDists = {
        'hiking-beta': { min: 0.001, max: 0.005 },
        'hiking-mountain': { min: 0.001, max: 0.005 },
        'trekking': { min: 0.001, max: 0.005 },
        'trekking-safe': { min: 0.005, max: 0.025 },
        'trekking-cycloroutes-safe': { min: 0.005, max: 0.025 },
        'fastbike': { min: 0.008, max: 0.040 },
        'fastbike-lowtraffic': { min: 0.008, max: 0.040 },
        'fastbike-verylowtraffic': { min: 0.008, max: 0.040 },
        'gravel': { min: 0.005, max: 0.025 },
        'mtb': { min: 0.004, max: 0.020 },
        'car-fast': { min: 0.02, max: 0.1 },
        'car-short': { min: 0.02, max: 0.1 },
        'car-no-motorway': { min: 0.02, max: 0.1 },
        'car-no-toll': { min: 0.02, max: 0.1 },
        'crow': { min: 0, max: 0 }
    };

    let scaleControl = null;    // Scale control to be displayed at the left bottom of the map

    /* Undo and redo stacks for undo and redo actions */
    const undoStack = [];   
    const redoStack = [];
    const MAX_HISTORY = 50;     // Max number of actions that can be undone

    //*****************
    // MAIN FUNCTIONS *
    //*****************

    //---------------------------------------------------
    // Define settings button to open ettings side panel
    //---------------------------------------------------
    function activateSettingsBtn() {
        if (context.settingsBtnActivated) 
            return;

        const settingsBtn = document.getElementById("settingsBtn");
        const sidePanel = document.getElementById("sidePanel");

        settingsBtn.addEventListener("mouseenter", () => {
            const bubble = document.createElement("div");
            bubble.id = "settingsTooltip";
            bubble.textContent = context.language === "EN" ? "Settings" : "Préférences";
            bubble.style.position = "absolute";
            bubble.style.top = "120%";
            bubble.style.left = "50%";
            bubble.style.transform = "translateX(-50%)";
            bubble.style.transform = "translateX(-20%)";
            bubble.style.background = "#333";
            bubble.style.color = "white";
            bubble.style.padding = "6px 10px";
            bubble.style.borderRadius = "4px";
            bubble.style.fontSize = "12px";
            bubble.style.whiteSpace = "nowrap";
            bubble.style.zIndex = "9999";
            settingsBtn.appendChild(bubble);
        });

        settingsBtn.addEventListener("mouseleave", () => {
            const bubble = document.getElementById("settingsTooltip");
            if (bubble) bubble.remove();
        });

        settingsBtn.addEventListener("click", () => {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }

            sidePanel.classList.toggle("open");

            if (sidePanel.classList.contains("open"))
                generateSidePanelContents();
        });

        document.addEventListener("click", (e) => {
            if (!sidePanel.contains(e.target) && !settingsBtn.contains(e.target)) {
                sidePanel.classList.remove("open");
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                sidePanel.classList.remove("open");
            }
        });

        sidePanel.addEventListener("click", (e) => {
            e.stopPropagation();
        });

        sidePanel.addEventListener("mousedown", (e) => {
            e.stopPropagation();
        });

        sidePanel.addEventListener("touchstart", (e) => {
            e.stopPropagation();
        });

        context.settingsBtnActivated = true; 
    }

    //-------------------------------
    // Change interest place color
    //-------------------------------
    function changeIntPlColor(color) {
        context.operationInProcess = true;

        if (context.editedIntPl === null || context.editedIntPl < 0 || context.editedIntPl >= interestPlaces.length) {
            context.operationInProcess = false;

            return;
        }

        const intPl = interestPlaces[context.editedIntPl];
        const i = context.editedIntPl;

        const beforeState = { color: intPl.color };
        const afterState = { color: color };

        execute(new ChangeIntPlColor(intPl, i, beforeState, afterState));

        context.operationInProcess = false;
    }

    //-------------------------------
    // Change stage color
    //-------------------------------
    function changeStageColor(color) {
        context.operationInProcess = true;

        if (context.editedStage === null || context.editedStage < 0 || context.editedStage >= stages.length) {
            context.operationInProcess = false;

            return;
        }

        const stage = stages[context.editedStage];
        const i = context.editedStage;

        const beforeState = { color: stage.color };
        const afterState = { color: color };

        execute(new ChangeStageColor(stage, i, beforeState, afterState));

        context.operationInProcess = false;
    }

    //-----------------------------------
    // Change stage position in the list
    //-----------------------------------
    function changeStagePosition(newPosition) {
        context.operationInProcess = true;

        if (context.editedStage === null) {
            context.operationInProcess = false;

            return;
        }

        const stage = stages[context.editedStage];
        const stageIdx = context.editedStage;

        let newStageIdx = null;
        if (newPosition === 'before') {
            if (context.editedStage === 0) {
                context.operationInProcess = false;

                return;
            }
            newStageIdx = context.editedStage - 1;
        } else if (newPosition === 'first') {
            if (context.editedStage === 0) { 
                context.operationInProcess = false;

                return;
            }
            newStageIdx = 0;
        } else if (newPosition === 'after') {
            if (context.editedStage === stages.length - 1) {
                context.operationInProcess = false;

                return;
            }
            newStageIdx = context.editedStage + 1;
        } else if (newPosition === 'last') {
            if (context.editedStage === stages.length - 1) {
                context.operationInProcess = false;

                return;
            }
            newStageIdx = stages.length - 1;
        } else {
            context.operationInProcess = false;

            return;
        }

        const beforeState = null;
        const afterState = { newStageIdx: newStageIdx };
        execute(new ChangeStagePosition(stage, stageIdx, beforeState, afterState));        

        context.operationInProcess = false;
    }

    //--------------------------------------------------------
    // Create command list control for interest places edit
    //--------------------------------------------------------
    function createCmdListEdtIntPlControl(wrapper) {
        // Create global container
        const container = L.DomUtil.create('div', 'info menu');
        container.style.maxWidth = '350px';
        container.style.boxSizing = 'border-box';
        container.style.display = 'flex';
        container.style.flexDirection = 'column';

        // Create header with arrow
        const header = L.DomUtil.create('div', 'menu-header', container);
        header.style.cursor = 'pointer';
        header.fontSize = '14px';
        header.fontWeight = 'bold';
        header.innerHTML = context.language === 'EN' ? '<strong>Mouse actions & keyboard shortcuts</strong> <span>▼</span>' : '<strong>Actions avec souris & raccourcis clavier</strong> <span>▼</span>';
        const arrow = header.querySelector('span');

        // Create list of commands
        const content = L.DomUtil.create('div', 'menu-content', container);
        content.style.fontSize = '12px';
        content.style.overflowY = context.spannedCommand ? 'auto' : 'hidden'; // scroll when expanded
        content.style.transition = 'max-height 0.3s ease';

        content.innerHTML = context.language === 'EN' ? `
            <br><strong>Create/edit interest place:</strong><br>
            <table class="command-table">
                <tr>
                    <td><strong>Click on the map</strong></td>
                    <td>Create a new interest place</td>
                </tr>
                <tr>
                    <td><strong>Double click on the<br>interest place</strong></td>
                    <td>Delete the interest place</td>
                </tr>
                <tr>
                    <td><strong>Drag & drop the interest<br>place</strong></td>
                    <td>Move the interest place</td>
                </tr>
                <tr>
                    <td><strong>n</strong></td>
                    <td>Set a name to the interest place</td>
                </tr>
                <tr>
                    <td><strong>c</strong></td>
                    <td>Set the interest place to the default color</td>
                </tr>
                <tr>
                    <td><strong>f</strong></td>
                    <td>Focus on the interest place</td>
                </tr>
                <tr>
                    <td><strong>d or Del</strong></td>
                    <td>Delete the interest place</td>
                </tr>
                <tr>
                    <td><strong>Escape</strong></td>
                    <td>Quit editing the interest place</td>
                </tr>
            </table>
            <br><strong>Global:</strong><br>
            <table class="command-table">
                <tr>
                    <td><strong>Double click on the map</strong></td>
                    <td>Start creating a new stage</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + p</strong></td>
                    <td>Start creating a new interest place</td>
                </tr>
                <tr>
                    <td><strong>Double click on a stage</strong></td>
                    <td>Edit the stage</td>
                </tr>
                <tr>
                    <td><strong>Double click on an<br>interest place</strong></td>
                    <td>Edit the interest place</td>
                </tr>
                <tr>
                    <td><strong>?</strong></td>
                    <td>Display the address of the point where the mouse cursor is located</td>
                </tr>
                <tr>
                    <td><strong>h</strong></td>
                    <td>Display the altitude of the point where the mouse cursor is located</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + i</strong></td>
                    <td>Import a route from a GPX file</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + e</strong></td>
                    <td>Export the route to a GPX file</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + f</strong></td>
                    <td>Focus on route</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + z</strong></td>
                    <td>Undo last action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + y</strong></td>
                    <td>Redo last action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + r</strong></td>
                    <td>Reset the route</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + h</strong></td>
                    <td>Help</td>
                </tr>
            </table>
        ` : `
            <br><strong>Création/modification de lieu d'intérêt:</strong><br>
            <table class="command-table">
                <tr>
                    <td><strong>Cliquer sur la carte</strong></td>
                    <td>Créer un nouveau lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>Double cliquer sur le<br>lieu d'intérêt</strong></td>
                    <td>Supprimer le lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>Tirer-déposer le lieu<br>d'intérêt</strong></td>
                    <td>Déplacer le lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>n</strong></td>
                    <td>Attribuer un nom au lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>c</strong></td>
                    <td>Attribuer la couleur par défaut au lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>f</strong></td>
                    <td>Focaliser sur le lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>d ou Suppr</strong></td>
                    <td>Supprimer le lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>Echappement</strong></td>
                    <td>Terminer la création/modification du lieu d'intérêt</td>
                </tr>
            </table>
            <br><strong>Générales :</strong><br>
            <table class="command-table">
                <tr>
                    <td><strong>Double cliquer sur la<br>carte</strong></td>
                    <td>Commencer la création d'une nouvelle étape</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + p</strong></td>
                    <td>Commencer la création d'un nouveau lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>Double cliquer sur une<br>étape</strong></td>
                    <td>Modifier l'étape</td>
                </tr>
                <tr>
                    <td><strong>Double cliquer sur un<br>lieu d'intérêt</strong></td>
                    <td>Modifier le lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>?</strong></td>
                    <td>Afficher l'adresse du point où se trouve le curseur de la souris</td>
                </tr>
                <tr>
                    <td><strong>h</strong></td>
                    <td>Afficher l'altitude du point où se trouve le curseur de la souris</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + i</strong></td>
                    <td>Importer un itinéraire d'un fichier GPX</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + e</strong></td>
                    <td>Exporter l'itinéraire dans un fichier GPX</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + f</strong></td>
                    <td>Focaliser sur l'itinéraire</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + z</strong></td>
                    <td>Défaire la dernière action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + y</strong></td>
                    <td>Refaire la dernière action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + r</strong></td>
                    <td>Réinitialiser l'itinéraire</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + h</strong></td>
                    <td>Aide</td>
                </tr>
            </table>
        `;

        // Adjust max height to content
        if (context.spannedCommand) {
            L.DomEvent.disableScrollPropagation(wrapper);

            content.style.maxHeight = '0';       // collapse
            content.style.overflow = 'hidden';

            requestAnimationFrame(() => {
            const mapContainer = map.getContainer(); // Leaflet map container
            const mapHeight = mapContainer.clientHeight;
            const containerRect = container.getBoundingClientRect();
            const availableHeight = mapHeight - containerRect.top - 80; // 10px padding
            content.style.maxHeight = availableHeight + 'px';   // Expand
            content.style.overflowY = 'auto';
            });
        } else {
            L.DomEvent.off(wrapper, 'wheel');
            L.DomEvent.off(wrapper, 'mousewheel');
            L.DomEvent.off(wrapper, 'DOMMouseScroll');
            
            content.style.maxHeight = '0';       // Collapse
            content.style.overflow = 'hidden';
        }

        // Select arrow shape
        arrow.textContent = context.spannedCommand ? '▲' : '▼';

        // Handle clicks on the arrow
        L.DomEvent.on(header, 'click', () => {
            context.spannedCommand = !context.spannedCommand;

            // Adjust max height to content
            if (context.spannedCommand) {
                L.DomEvent.disableScrollPropagation(wrapper);

                const mapContainer = map.getContainer(); // Leaflet map container
                const mapHeight = mapContainer.clientHeight;
                const containerRect = container.getBoundingClientRect();
                const availableHeight = mapHeight - containerRect.top - 80; // 10px padding

                content.style.maxHeight = availableHeight + 'px';   // Expand
                content.style.overflowY = 'auto';
            } else {
                L.DomEvent.off(wrapper, 'wheel');
                L.DomEvent.off(wrapper, 'mousewheel');
                L.DomEvent.off(wrapper, 'DOMMouseScroll');
            
                content.style.maxHeight = '0';       // Collapse
                content.style.overflow = 'hidden';
            }

            arrow.textContent = context.spannedCommand ? '▲' : '▼';
        });

        return container;
    }

    //--------------------------------------------
    // Create command list control for stage edit
    //--------------------------------------------
    function createCmdListEdtStgControl(wrapper) {
        // Create global container
        const container = L.DomUtil.create('div', 'info menu');
        container.style.maxWidth = '350px';
        container.style.boxSizing = 'border-box';
        container.style.display = 'flex';
        container.style.flexDirection = 'column';

        // Create header with arrow
        const header = L.DomUtil.create('div', 'menu-header', container);
        header.style.cursor = 'pointer';
        header.fontSize = '14px';
        header.fontWeight = 'bold';
        header.innerHTML = context.language === 'EN' ? '<strong>Mouse actions & keyboard shortcuts</strong> <span>▼</span>' : '<strong>Actions avec souris & raccourcis clavier</strong> <span>▼</span>';
        const arrow = header.querySelector('span');

        // Create list of commands
        const content = L.DomUtil.create('div', 'menu-content', container);
        content.style.fontSize = '12px';
        content.style.overflowY = context.spannedCommand ? 'auto' : 'hidden'; // scroll when expanded
        content.style.transition = 'max-height 0.3s ease';

        content.innerHTML = context.language === 'EN' ? `
            <br><strong>Create/edit stage:</strong><br>
            <table class="command-table">
                <tr>
                    <td><strong>Click on the map</strong></td>
                    <td>Add a new point to the<br>stage</td>
                </tr>
                <tr>
                    <td><strong>Double click on a section<br>of the stage</strong></td>
                    <td>Insert a point in the stage</td>
                </tr>
                <tr>
                    <td><strong>Double click on a point<br>of the stage</strong></td>
                    <td>Remove the point</td>
                </tr>
                <tr>
                    <td><strong>Drag & drop a point or a<br>section of the stage</strong></td>
                    <td>Modify the stage path</td>
                </tr>
                <tr>
                    <td><strong>n</strong></td>
                    <td>Set a name to the stage</td>
                </tr>
                <tr>
                    <td><strong>c</strong></td>
                    <td>Set the stage to the default color</td>
                </tr>
                <tr>
                    <td><strong>r</strong></td>
                    <td>Reverse stage direction</td>
                </tr>
                <tr>
                    <td><strong>s</strong></td>
                    <td>Split stage</td>
                </tr>
                <tr>
                    <td><strong>m</strong></td>
                    <td>Merge stage</td>
                </tr>
                <tr>
                    <td><strong>f</strong></td>
                    <td>Focus on stage</td>
                </tr>
                <tr>
                    <td><strong>b</strong> or <strong>a</strong></td>
                    <td>Move stage to previous or next position in the list</td>
                </tr>
                <tr>
                    <td><strong>u</strong> or <strong>v</strong></td>
                    <td>Delete the last or first point of the stage</td>
                </tr>
                <tr>
                    <td><strong>d or Del</strong></td>
                    <td>Delete the stage</td>
                </tr>
                <tr>
                    <td><strong>Escape</strong></td>
                    <td>Quit editing the stage</td>
                </tr>
            </table>
            <br><strong>Global:</strong><br>
            <table class="command-table">
                <tr>
                    <td><strong>Double click on the map</strong></td>
                    <td>Start creating a new stage</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + p</strong></td>
                    <td>Start creating a new<br>interest place</td>
                </tr>
                <tr>
                    <td><strong>Double click on a stage</strong></td>
                    <td>Edit the stage</td>
                </tr>
                <tr>
                    <td><strong>Double click on an<br>interest place</strong></td>
                    <td>Edit the interest place</td>
                </tr>
                <tr>
                    <td><strong>?</strong></td>
                    <td>Display the address of the point where the mouse cursor is located</td>
                </tr>
                <tr>
                    <td><strong>h</strong></td>
                    <td>Display the altitude of the point where the mouse cursor is located</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + i</strong></td>
                    <td>Import a route from a GPX file</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + e</strong></td>
                    <td>Export the route to a GPX file</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + f</strong></td>
                    <td>Focus on route</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + z</strong></td>
                    <td>Undo last action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + y</strong></td>
                    <td>Redo last action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + r</strong></td>
                    <td>Reset the route</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + h</strong></td>
                    <td>Help</td>
                </tr>
            </table>
        ` : `
            <br><strong>Création/modification d'étape:</strong><br>
            <table class="command-table">
                <tr>
                    <td><strong>Cliquer sur la carte</strong></td>
                    <td>Ajouter un nouveau point à l'étape</td>
                </tr>
                <tr>
                    <td><strong>Double cliquer sur une<br>section de l'étape</strong></td>
                    <td>Insérer un point dans l'étape</td>
                </tr>
                <tr>
                    <td><strong>Double cliquer sur un<br>point de l'étape</strong></td>
                    <td>Supprimer le point</td>
                </tr>
                <tr>
                    <td><strong>Tirer-déposer un point<br>ou une section de l'étape</strong></td>
                    <td>Modifier le tracé de l'étape</td>
                </tr>
                <tr>
                    <td><strong>n</strong></td>
                    <td>Attribuer un nom à l'étape</td>
                </tr>
                <tr>
                    <td><strong>c</strong></td>
                    <td>Attribuer la couleur par défaut à l'étape</td>
                </tr>
                <tr>
                <tr>
                    <td><strong>r</strong></td>
                    <td>Inverser la direction de l'étape</td>
                </tr>
                <tr>
                    <td><strong>s</strong></td>
                    <td>Partager l'étape</td>
                </tr>
                <tr>
                    <td><strong>m</strong></td>
                    <td>Fusionner l'étape</td>
                </tr>
                <tr>
                    <td><strong>f</strong></td>
                    <td>Focaliser sur l'étape</td>
                </tr>
                <tr>
                    <td><strong>b</strong> ou <strong>a</strong></td>
                    <td>Déplacer l'étape vers la position précédente ou suivante dans la liste</td>
                </tr>
                <tr>
                    <td><strong>u</strong> ou <strong>v</strong></td>
                    <td>Supprimer le dernier ou le premier point de l'étape</td>
                </tr>
                <tr>
                    <td><strong>d ou Suppr</strong></td>
                    <td>Supprimer l'étape</td>
                </tr>
                <tr>
                    <td><strong>Echappement</strong></td>
                    <td>Terminer la création/modification d'étape</td>
                </tr>
            </table>
            <br><strong>Générales :</strong><br>
            <table class="command-table">
                <tr>
                    <td><strong>Double cliquer sur la<br>carte</strong></td>
                    <td>Commencer la création d'une nouvelle étape</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + p</strong></td>
                    <td>Commencer la création d'un nouveau lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>Double cliquer sur une<br>étape</strong></td>
                    <td>Modifier l'étape</td>
                </tr>
                <tr>
                    <td><strong>Double cliquer sur un<br>lieu d'intérêt</strong></td>
                    <td>Modifier le lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>?</strong></td>
                    <td>Afficher l'adresse du point où se trouve le curseur de la souris</td>
                </tr>
                <tr>
                    <td><strong>h</strong></td>
                    <td>Afficher l'altitude du point où se trouve le curseur de la souris</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + i</strong></td>
                    <td>Importer un itinéraire d'un fichier GPX</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + e</strong></td>
                    <td>Exporter l'itinéraire dans un fichier GPX</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + f</strong></td>
                    <td>Focaliser sur l'itinéraire</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + z</strong></td>
                    <td>Défaire la dernière action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + y</strong></td>
                    <td>Refaire la dernière action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + r</strong></td>
                    <td>Réinitialiser l'itinéraire</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + h</strong></td>
                    <td>Aide</td>
                </tr>
            </table>
        `;

        // Adjust max height to content
        if (context.spannedCommand) {
            L.DomEvent.disableScrollPropagation(wrapper);

            content.style.maxHeight = '0';       // collapse
            content.style.overflow = 'hidden';

            requestAnimationFrame(() => {
                const mapContainer = map.getContainer(); // Leaflet map container
                const mapHeight = mapContainer.clientHeight;
                const containerRect = container.getBoundingClientRect();
                const availableHeight = mapHeight - containerRect.top - 80; // 10px padding
                content.style.maxHeight = availableHeight + 'px';   // Expand
                content.style.overflowY = 'auto';
            });
        } else {
            L.DomEvent.off(wrapper, 'wheel');
            L.DomEvent.off(wrapper, 'mousewheel');
            L.DomEvent.off(wrapper, 'DOMMouseScroll');
            
            content.style.maxHeight = '0';       // Collapse
            content.style.overflow = 'hidden';
        }

        // Select arrow shape
        arrow.textContent = context.spannedCommand ? '▲' : '▼';

        // Handle clicks on the arrow
        L.DomEvent.on(header, 'click', () => {
            context.spannedCommand = !context.spannedCommand;

            // Adjust max height to content
            if (context.spannedCommand) {
                L.DomEvent.disableScrollPropagation(wrapper);
                
                const mapContainer = map.getContainer(); // Leaflet map container
                const mapHeight = mapContainer.clientHeight;
                const containerRect = container.getBoundingClientRect();
                const availableHeight = mapHeight - containerRect.top - 80; // 10px padding

                content.style.maxHeight = availableHeight + 'px';   // Expand
                content.style.overflowY = 'auto';
            } else {
                L.DomEvent.off(wrapper, 'wheel');
                L.DomEvent.off(wrapper, 'mousewheel');
                L.DomEvent.off(wrapper, 'DOMMouseScroll');

                content.style.maxHeight = '0';       // Collapse
                content.style.overflow = 'hidden';
            }

            arrow.textContent = context.spannedCommand ? '▲' : '▼';
        });

        return container;
    }

    //------------------------------------------
    // Create command list control for non edit
    //------------------------------------------
    function createCmdListNonEdtControl(wrapper) {
        // Create global container
        const container = L.DomUtil.create('div', 'info menu');
        container.style.maxWidth = '350px';
        container.style.boxSizing = 'border-box';
        container.style.display = 'flex';
        container.style.flexDirection = 'column';

        // Create header iwth span arrow
        const header = L.DomUtil.create('div', 'menu-header', container);
        header.style.cursor = 'pointer';
        header.style.fontSize = '14px';
        header.innerHTML = context.language === 'EN' ? '<strong>Mouse actions & keyboard shortcuts</strong> <span>▼</span>' : '<strong>Actions avec souris & raccourcis clavier</strong> <span>▼</span>';
        const arrow = header.querySelector('span');

        // Create command list
        const content = L.DomUtil.create('div', 'menu-content', container);
        content.style.fontSize = '12px';
        content.style.overflowY = context.spannedCommand ? 'auto' : 'hidden'; // scroll when expanded
        content.style.transition = 'max-height 0.3s ease';

        content.innerHTML = context.language === 'EN' ? `
            <br><strong>Global:</strong><br>
            <table class="command-table">
                <tr>
                    <td><strong>Double click on the map</strong></td>
                    <td>Start creating a new stage</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + p</strong></td>
                    <td>Start creating a new<br>interest place</td>
                </tr>
                <tr>
                    <td><strong>Double click on a stage</strong></td>
                    <td>Edit the stage</td>
                </tr>
                <tr>
                    <td><strong>Double click on an<br>interest place</strong></td>
                    <td>Edit the interest place</td>
                </tr>
                <tr>
                    <td><strong>?</strong></td>
                    <td>Display the address of the point where the mouse cursor is located</td>
                </tr>
                <tr>
                    <td><strong>h</strong></td>
                    <td>Display the altitude of the point where the mouse cursor is located</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + i</strong></td>
                    <td>Import a route from a GPX file</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + e</strong></td>
                    <td>Export the route to a GPX file</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + f</strong></td>
                    <td>Focus on route</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + z</strong></td>
                    <td>Undo last action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + y</strong></td>
                    <td>Redo last action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + r</strong></td>
                    <td>Reset the current route</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + h</strong></td>
                    <td>Help</td>
                </tr>
            </table>
        ` : `
            <br><strong>Générales :</strong><br><br>
            <table class="command-table">
                <tr>
                    <td><strong>Double cliquer sur la<br>carte</strong></td>
                    <td>Commencer la création d'une nouvelle étape</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + p</strong></td>
                    <td>Commencer la création d'un nouveau lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>Double cliquer sur une<br>étape</strong></td>
                    <td>Modifier l'étape</td>
                </tr>
                <tr>
                    <td><strong>Double cliquer sur un<br>lieu d'intérêt</strong></td>
                    <td>Modifier le lieu d'intérêt</td>
                </tr>
                <tr>
                    <td><strong>?</strong></td>
                    <td>Afficher l'adresse du point où se trouve le curseur de la souris</td>
                </tr>
                <tr>
                    <td><strong>h</strong></td>
                    <td>Afficher l'altitude du point où se trouve le curseur de la souris</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + i</strong></td>
                    <td>Importer un itinéraire d'un<br>fichier GPX</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + e</strong></td>
                    <td>Exporter l'itinéraire dans un<br>fichier GPX</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + f</strong></td>
                    <td>Focaliser sur l'itinéraire</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + z</strong></td>
                    <td>Défaire la dernière action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + y</strong></td>
                    <td>Refaire la dernière action</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + r</strong></td>
                    <td>Réinitialiser l'itinéraire<br>en cours</td>
                </tr>
                <tr>
                    <td><strong>Ctrl + h</strong></td>
                    <td>Aide</td>
                </tr>
            </table>
        `;

        const isExpanded = context.spannedCommand === true;     // Restore spanned status

        // Adjust max height to content
        if (context.spannedCommand) {
            L.DomEvent.disableScrollPropagation(wrapper);

            content.style.maxHeight = '0';       // collapse
            content.style.overflow = 'hidden';

            requestAnimationFrame(() => {
            const mapContainer = map.getContainer(); // Leaflet map container
            const mapHeight = mapContainer.clientHeight;
            const containerRect = container.getBoundingClientRect();
            const availableHeight = mapHeight - containerRect.top - 10; // 10px padding
            content.style.maxHeight = availableHeight + 'px';   // Expand
            content.style.overflowY = 'auto';
            });
        } else {
            L.DomEvent.off(wrapper, 'wheel');
            L.DomEvent.off(wrapper, 'mousewheel');
            L.DomEvent.off(wrapper, 'DOMMouseScroll');
            
            content.style.maxHeight = '0';       // Collapse
            content.style.overflow = 'hidden';
        }

        // Select arrow shape
        arrow.textContent = context.spannedCommand ? '▲' : '▼';

        // Handle clicks on the arrow
        L.DomEvent.on(header, 'click', () => {
            context.spannedCommand = !context.spannedCommand;

            // Adjust max height to content
            if (context.spannedCommand) {
                L.DomEvent.disableScrollPropagation(wrapper);
    
                const mapContainer = map.getContainer(); // Leaflet map container
                const mapHeight = mapContainer.clientHeight;
                const containerRect = container.getBoundingClientRect();
                const availableHeight = mapHeight - containerRect.top - 10; // 10px padding

                content.style.maxHeight = availableHeight + 'px';   // Expand
                content.style.overflowY = 'auto';
            } else {
                L.DomEvent.off(wrapper, 'wheel');
                L.DomEvent.off(wrapper, 'mousewheel');
                L.DomEvent.off(wrapper, 'DOMMouseScroll');
            
                content.style.maxHeight = '0';       // Collapse
                content.style.overflow = 'hidden';
            }

            arrow.textContent = context.spannedCommand ? '▲' : '▼';
        });

        return container;
    }

    //-----------------------------------------------
    // Create edit interest places buttons control
    //-----------------------------------------------
    function createEdtIntPlButtonsControl() {
        // Create title division
        const titleContainer = document.createElement('div');
        titleContainer.style.display = 'flex';
        titleContainer.style.alignItems = 'center';
        titleContainer.style.gap = '8px';

        // Create global label
        const globalLabel = document.createElement('span');
        globalLabel.textContent = context.language === 'EN' ? 'Edit interest place actions' : 'Actions d\'édition de lieu d\'intérêt';
        globalLabel.style.fontSize = '14px';
        globalLabel.style.fontWeight = 'bold';
        titleContainer.appendChild(globalLabel);

        // Create buttons division
        const buttonsContainer = document.createElement('div');
        buttonsContainer.style.display = 'flex';
        buttonsContainer.style.alignItems = 'center';
        buttonsContainer.style.gap = '8px';

        // Create set name icon
        const snIcon = document.createElement('i');
        snIcon.classList.add('fa-solid', 'fa-n');
        snIcon.style.fontSize = '20px';
        snIcon.style.lineHeight = '20px';
        snIcon.style.width = '27px';
        snIcon.style.height = '20px';
        snIcon.style.display = 'inline-flex';
        snIcon.style.alignItems = 'center';
        snIcon.style.justifyContent = 'center';

        // Create submit button for setting the stage's name
        const setNameButton = document.createElement('button');
        setNameButton.appendChild(snIcon);
        setNameButton.style.width = '29px';
        setNameButton.style.height = '30px';
        setNameButton.style.padding = '0';
        setNameButton.style.display = 'flex';
        setNameButton.style.alignItems = 'center';
        setNameButton.style.justifyContent = 'center';
        setNameButton.title = context.language === 'EN' ? 'Set interest place name' : 'Attribuer un nom au lieu d\'intérêt';
        buttonsContainer.appendChild(setNameButton);

        // Define submit handler (for setting the stage's name)
        async function setNameHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            setIntPlName();
        }
        setNameButton.addEventListener('click', setNameHandler);  // Associate submit handler with button
    
        // Create set color icon
        const scIcon = document.createElement('i');
        scIcon.classList.add('fa-solid', 'fa-c');
        scIcon.style.fontSize = '20px';
        scIcon.style.lineHeight = '20px';
        scIcon.style.width = '27px';
        scIcon.style.height = '20px';
        scIcon.style.display = 'inline-flex';
        scIcon.style.alignItems = 'center';
        scIcon.style.justifyContent = 'center';

        // Create submit button for change stage order
        const setColorButton = document.createElement('button');
        setColorButton.appendChild(scIcon);
        setColorButton.style.width = '32px';
        setColorButton.style.height = '30px';
        setColorButton.style.padding = '0';
        setColorButton.style.display = 'flex';
        setColorButton.style.alignItems = 'center';
        setColorButton.style.justifyContent = 'center';
        setColorButton.title = context.language === 'EN' ? 'Change interest place color' : 'Modifier la couleur du lieu d\'intérêt';
        setColorButton.addEventListener('click', (e) => {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            e.stopPropagation(); // Prevent click outside to close immediately

            // If the menu already exists, delete it
            let existingMenu = document.getElementById('set-color-menu');
            if (existingMenu) {
                existingMenu.remove();
                return;
            }

            // Create menu
            const menu = document.createElement('div');
            menu.id = 'set-color-menu';
            menu.style.position = 'absolute';
            menu.style.background = '#fff';
            menu.style.border = '1px solid #ccc';
            menu.style.padding = '5px';
            menu.style.zIndex = 1000;
            menu.style.boxShadow = '0 2px 6px rgba(0,0,0,0.15)';
            menu.style.borderRadius = '4px';
            menu.style.fontSize = '12px';

            // Position menu under button
            const rect = setColorButton.getBoundingClientRect();
            menu.style.left = rect.left + 'px';
            menu.style.top = (rect.bottom + window.scrollY) + 'px';

            // Add the options
            const options = [
                { label: context.language === 'EN' ? "Green" : "Vert", action: () => changeIntPlColor('green') },
                { label: context.language === 'EN' ? "Blue" : "Bleu", action: () => changeIntPlColor('blue') },
                { label: context.language === 'EN' ? "Red" : "Rouge", action: () => changeIntPlColor('red') },
                { label: context.language === 'EN' ? "Purple" : "Violet", action: () => changeIntPlColor('purple') },
                { label: context.language === 'EN' ? "Brown" : "Marron", action: () => changeIntPlColor('brown') },
                { label: context.language === 'EN' ? "Pink" : "Rose", action: () => changeIntPlColor('pink') },
                { label: context.language === 'EN' ? "Grey" : "Gris", action: () => changeIntPlColor('grey') }
            ];

            options.forEach(opt => {
                const item = document.createElement('div');
                item.textContent = opt.label;
                item.style.padding = '4px 8px';
                item.style.cursor = 'pointer';

                item.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    opt.action();
                    menu.remove();
                });

                item.addEventListener('mouseover', () => item.style.background = '#eee');
                item.addEventListener('mouseout', () => item.style.background = '');

                menu.appendChild(item);
            });

            document.body.appendChild(menu);

            //------------------------
            // Automatic menu closure
            //------------------------

            let inside = true;

            const setInside = () => inside = true;
            const setOutside = () => {
                inside = false;
                setTimeout(() => {
                    if (!inside) menu.remove();
                }, 150);
            };

            // Button hovering
            setColorButton.addEventListener('pointerenter', setInside);
            setColorButton.addEventListener('pointerleave', setOutside);

            // Survol du menu
            menu.addEventListener('pointerenter', setInside);
            menu.addEventListener('pointerleave', setOutside);

            // Close if the user clicks elsewhere
            const closeOnClickOutside = (ev) => {
                if (!menu.contains(ev.target) && ev.target !== setColorButton) {
                    menu.remove();
                    document.removeEventListener('click', closeOnClickOutside);
                }
            };

            // Wait a tick to avoid immediate closure
            setTimeout(() => {
                document.addEventListener('click', closeOnClickOutside);
            }, 0);
        });
        buttonsContainer.appendChild(setColorButton);

        // Create focus icon
        const focusIcon = document.createElement('i');
        focusIcon.classList.add('fa-solid', 'fa-arrows-to-circle');
        focusIcon.style.fontSize = '20px';
        focusIcon.style.lineHeight = '20px';
        focusIcon.style.width = '27px';
        focusIcon.style.height = '20px';
        focusIcon.style.display = 'inline-flex';
        focusIcon.style.alignItems = 'center';
        focusIcon.style.justifyContent = 'center';

        // Create submit button for focusing to a GPX file
        const focusButton = document.createElement('button');
        focusButton.appendChild(focusIcon);
        focusButton.style.width = '29px';
        focusButton.style.height = '30px';
        focusButton.style.padding = '0';
        focusButton.style.display = 'flex';
        focusButton.style.alignItems = 'center';
        focusButton.style.justifyContent = 'center';
        focusButton.title = context.language === 'EN' ? 'Focus on interest place' : 'Focaliser sur le lieu d\'intérêt';
        buttonsContainer.appendChild(focusButton);

        // Define submit handler (for focusing to a GPX file)
        async function focusHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            focusOnIntPl();
        }
        focusButton.addEventListener('click', focusHandler);  // Associate submit handler with button
    
        // Create delete interest place icon
        const dsIcon = document.createElement('i');
        dsIcon.classList.add('fa-regular', 'fa-trash-can');
        dsIcon.style.fontSize = '20px';
        dsIcon.style.lineHeight = '20px';
        dsIcon.style.width = '27px';
        dsIcon.style.height = '20px';
        dsIcon.style.display = 'inline-flex';
        dsIcon.style.alignItems = 'center';
        dsIcon.style.justifyContent = 'center';

        // Create submit button for deleting the interest place
        const delIntPlButton = document.createElement('button');
        delIntPlButton.appendChild(dsIcon);
        delIntPlButton.style.width = '29px';
        delIntPlButton.style.height = '30px';
        delIntPlButton.style.padding = '0';
        delIntPlButton.style.display = 'flex';
        delIntPlButton.style.alignItems = 'center';
        delIntPlButton.style.justifyContent = 'center';
        delIntPlButton.title = context.language === 'EN' ? 'Delete interest place' : 'Supprimer le lieu d\'intérêt';
        buttonsContainer.appendChild(delIntPlButton);

        // Define submit handler (for deleting the interest place)
        async function delIntPlHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            if (confirm(context.language === 'EN' ? "Are you sure you want to delete the edited interest place?" : "Etes-vous sûr de vouloir supprimer le lieu d\'intérêt en cours d'édition ?")) 
                deleteIntPl(context.editedIntPl);
        }
        delIntPlButton.addEventListener('click', delIntPlHandler);  // Associate submit handler with button
    
        // Create quit edition icon
        const qeIcon = document.createElement('i');
        qeIcon.classList.add('fa-solid', 'fa-arrow-right-from-bracket');
        qeIcon.style.fontSize = '20px';
        qeIcon.style.lineHeight = '20px';
        qeIcon.style.width = '27px';
        qeIcon.style.height = '20px';
        qeIcon.style.display = 'inline-flex';
        qeIcon.style.alignItems = 'center';
        qeIcon.style.justifyContent = 'center';

        // Create submit button for quitting edit mode
        const quitEdtButton = document.createElement('button');
        quitEdtButton.appendChild(qeIcon);
        quitEdtButton.style.width = '29px';
        quitEdtButton.style.height = '30px';
        quitEdtButton.style.padding = '0';
        quitEdtButton.style.display = 'flex';
        quitEdtButton.style.alignItems = 'center';
        quitEdtButton.style.justifyContent = 'center';
        quitEdtButton.title = context.language === 'EN' ? 'Quit interest place edition' : 'Quitter l\'édition du lieu d\'intérêt';
        buttonsContainer.appendChild(quitEdtButton);

        // Define submit handler (for quitting edit mode)
        async function quitEdtHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            quitEditIntPl();
        }
        quitEdtButton.addEventListener('click', quitEdtHandler);  // Associate submit handler with button
       
        return [titleContainer, buttonsContainer];
    }

    //--------------------------------
    // Create edit stage buttons control
    //--------------------------------
    function createEdtStgButtonsControl() {
        // Create title division
        const titleContainer = document.createElement('div');
        titleContainer.style.display = 'flex';
        titleContainer.style.alignItems = 'center';
        titleContainer.style.gap = '8px';

        // Create global label
        const globalLabel = document.createElement('span');
        globalLabel.textContent = context.language === 'EN' ? 'Edit stage actions' : 'Actions d\'édition d\'étape';
        globalLabel.style.fontSize = '14px';
        globalLabel.style.fontWeight = 'bold';
        titleContainer.appendChild(globalLabel);

        // Create buttons division
        const buttonsContainer = document.createElement('div');
        buttonsContainer.style.display = 'flex';
        buttonsContainer.style.alignItems = 'center';
        buttonsContainer.style.gap = '8px';

        // Create set name icon
        const snIcon = document.createElement('i');
        snIcon.classList.add('fa-solid', 'fa-n');
        snIcon.style.fontSize = '20px';
        snIcon.style.lineHeight = '20px';
        snIcon.style.width = '27px';
        snIcon.style.height = '20px';
        snIcon.style.display = 'inline-flex';
        snIcon.style.alignItems = 'center';
        snIcon.style.justifyContent = 'center';

        // Create submit button for setting the stage's name
        const setNameButton = document.createElement('button');
        setNameButton.appendChild(snIcon);
        setNameButton.style.width = '29px';
        setNameButton.style.height = '30px';
        setNameButton.style.padding = '0';
        setNameButton.style.display = 'flex';
        setNameButton.style.alignItems = 'center';
        setNameButton.style.justifyContent = 'center';
        setNameButton.title = context.language === 'EN' ? 'Set stage name' : 'Attribuer un nom à l\'étape';
        buttonsContainer.appendChild(setNameButton);

        // Define submit handler (for setting the stage's name)
        async function setNameHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                return;
            }
    
            setStgName();
        }
        setNameButton.addEventListener('click', setNameHandler);  // Associate submit handler with button
    
        // Create set color icon
        const scIcon = document.createElement('i');
        scIcon.classList.add('fa-solid', 'fa-c');
        scIcon.style.fontSize = '20px';
        scIcon.style.lineHeight = '20px';
        scIcon.style.width = '27px';
        scIcon.style.height = '20px';
        scIcon.style.display = 'inline-flex';
        scIcon.style.alignItems = 'center';
        scIcon.style.justifyContent = 'center';

        // Create submit button for change stage order
        const setColorButton = document.createElement('button');
        setColorButton.appendChild(scIcon);
        setColorButton.style.width = '32px';
        setColorButton.style.height = '30px';
        setColorButton.style.padding = '0';
        setColorButton.style.display = 'flex';
        setColorButton.style.alignItems = 'center';
        setColorButton.style.justifyContent = 'center';
        setColorButton.title = context.language === 'EN' ? 'Change stage color' : 'Modifier la couleur de l\'étape';
        setColorButton.addEventListener('click', (e) => {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            e.stopPropagation(); // Prevent click outside to close immediately

            // If the menu already exists, delete it
            let existingMenu = document.getElementById('set-color-menu');
            if (existingMenu) {
                existingMenu.remove();
                return;
            }

            // Create menu
            const menu = document.createElement('div');
            menu.id = 'set-color-menu';
            menu.style.position = 'absolute';
            menu.style.background = '#fff';
            menu.style.border = '1px solid #ccc';
            menu.style.padding = '5px';
            menu.style.zIndex = 1000;
            menu.style.boxShadow = '0 2px 6px rgba(0,0,0,0.15)';
            menu.style.borderRadius = '4px';
            menu.style.fontSize = '12px';

            // Position menu under button
            const rect = setColorButton.getBoundingClientRect();
            menu.style.left = rect.left + 'px';
            menu.style.top = (rect.bottom + window.scrollY) + 'px';

            // Add the options
            const options = [
                { label: context.language === 'EN' ? "Blue" : "Bleu", action: () => changeStageColor('blue') },
                { label: context.language === 'EN' ? "Green" : "Vert", action: () => changeStageColor('green') },
                { label: context.language === 'EN' ? "Red" : "Rouge", action: () => changeStageColor('red') },
                { label: context.language === 'EN' ? "Purple" : "Violet", action: () => changeStageColor('purple') },
                { label: context.language === 'EN' ? "Brown" : "Marron", action: () => changeStageColor('brown') },
                { label: context.language === 'EN' ? "Pink" : "Rose", action: () => changeStageColor('pink') },
                { label: context.language === 'EN' ? "Grey" : "Gris", action: () => changeStageColor('grey') }
            ];

            options.forEach(opt => {
                const item = document.createElement('div');
                item.textContent = opt.label;
                item.style.padding = '4px 8px';
                item.style.cursor = 'pointer';

                item.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    opt.action();
                    menu.remove();
                });

                item.addEventListener('mouseover', () => item.style.background = '#eee');
                item.addEventListener('mouseout', () => item.style.background = '');

                menu.appendChild(item);
            });

            document.body.appendChild(menu);

            //------------------------
            // Automatic menu closure
            //------------------------

            let inside = true;

            const setInside = () => inside = true;
            const setOutside = () => {
                inside = false;
                setTimeout(() => {
                    if (!inside) menu.remove();
                }, 150);
            };

            // Button hovering
            setColorButton.addEventListener('pointerenter', setInside);
            setColorButton.addEventListener('pointerleave', setOutside);

            // Survol du menu
            menu.addEventListener('pointerenter', setInside);
            menu.addEventListener('pointerleave', setOutside);

            // Close if the user clicks elsewhere
            const closeOnClickOutside = (ev) => {
                if (!menu.contains(ev.target) && ev.target !== setColorButton) {
                    menu.remove();
                    document.removeEventListener('click', closeOnClickOutside);
                }
            };

            // Wait a tick to avoid immediate closure
            setTimeout(() => {
                document.addEventListener('click', closeOnClickOutside);
            }, 0);
        });
        buttonsContainer.appendChild(setColorButton);

        // Create reverse stage direction icon
        const rsIcon = document.createElement('i');
        rsIcon.classList.add('fa-solid', 'fa-arrow-right-arrow-left');
        rsIcon.style.fontSize = '20px';
        rsIcon.style.lineHeight = '20px';
        rsIcon.style.width = '27px';
        rsIcon.style.height = '20px';
        rsIcon.style.display = 'inline-flex';
        rsIcon.style.alignItems = 'center';
        rsIcon.style.justifyContent = 'center';

        // Create submit button for reverse stage direction
        const revStgButton = document.createElement('button');
        revStgButton.appendChild(rsIcon);
        revStgButton.style.width = '29px';
        revStgButton.style.height = '30px';
        revStgButton.style.padding = '0';
        revStgButton.style.display = 'flex';
        revStgButton.style.alignItems = 'center';
        revStgButton.style.justifyContent = 'center';
        revStgButton.title = context.language === 'EN' ? 'Reverse stage direction' : 'Inverser la direction de l\'étape';
        buttonsContainer.appendChild(revStgButton);

        // Define submit handler (for reverse stage direction)
        async function revStgHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            reverseStg();
        }
        revStgButton.addEventListener('click', revStgHandler);  // Associate submit handler with button
       
        // Create split stage icon
        const splitIcon = document.createElement('i');
        splitIcon.classList.add('fa-solid', 'fa-scissors');
        splitIcon.style.fontSize = '20px';
        splitIcon.style.lineHeight = '20px';
        splitIcon.style.width = '27px';
        splitIcon.style.height = '20px';
        splitIcon.style.display = 'inline-flex';
        splitIcon.style.alignItems = 'center';
        splitIcon.style.justifyContent = 'center';

        // Create submit button for split stage
        const splitStgButton = document.createElement('button');
        splitStgButton.appendChild(splitIcon);
        splitStgButton.style.width = '29px';
        splitStgButton.style.height = '30px';
        splitStgButton.style.padding = '0';
        splitStgButton.style.display = 'flex';
        splitStgButton.style.alignItems = 'center';
        splitStgButton.style.justifyContent = 'center';
        splitStgButton.title = context.language === 'EN' ? 'Split stage\n(Esc to cancel)' : 'Partager l\'étape en deux\n(Echap. pour annuler)';
        buttonsContainer.appendChild(splitStgButton);

        // Define submit handler (for split stage)
        async function splitStgHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }

            splitStage();
        }
        splitStgButton.addEventListener('click', splitStgHandler);  // Associate submit handler with button
       
        // Create merge before stage icon
        const mergeIcon = document.createElement('i');
        mergeIcon.classList.add('fa-solid', 'fa-handshake');
        mergeIcon.style.fontSize = '20px';
        mergeIcon.style.lineHeight = '20px';
        mergeIcon.style.width = '27px';
        mergeIcon.style.height = '20px';
        mergeIcon.style.display = 'inline-flex';
        mergeIcon.style.alignItems = 'center';
        mergeIcon.style.justifyContent = 'center';

        // Create submit button for merge before
        const mergeStgButton = document.createElement('button');
        mergeStgButton.appendChild(mergeIcon);
        mergeStgButton.style.width = '32px';
        mergeStgButton.style.height = '30px';
        mergeStgButton.style.padding = '0';
        mergeStgButton.style.display = 'flex';
        mergeStgButton.style.alignItems = 'center';
        mergeStgButton.style.justifyContent = 'center';
        mergeStgButton.title = context.language === 'EN' ? 'Merge stage with another one\n(Esc to cancel)' : 'Fusionner l\'étape avec une autre\n(Echap. pour annuler)';
        buttonsContainer.appendChild(mergeStgButton);

        // Define submit handler (for merge before)
        async function mergeStgHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }

            mergeStage();
        }
        mergeStgButton.addEventListener('click', mergeStgHandler);  // Associate submit handler with button
       
        // Create focus icon
        const focusIcon = document.createElement('i');
        focusIcon.classList.add('fa-solid', 'fa-arrows-to-circle');
        focusIcon.style.fontSize = '20px';
        focusIcon.style.lineHeight = '20px';
        focusIcon.style.width = '27px';
        focusIcon.style.height = '20px';
        focusIcon.style.display = 'inline-flex';
        focusIcon.style.alignItems = 'center';
        focusIcon.style.justifyContent = 'center';

        // Create submit button for focusing to a GPX file
        const focusButton = document.createElement('button');
        focusButton.appendChild(focusIcon);
        focusButton.style.width = '29px';
        focusButton.style.height = '30px';
        focusButton.style.padding = '0';
        focusButton.style.display = 'flex';
        focusButton.style.alignItems = 'center';
        focusButton.style.justifyContent = 'center';
        focusButton.title = context.language === 'EN' ? 'Focus on stage' : 'Focaliser sur l\'étape';
        buttonsContainer.appendChild(focusButton);

        // Define submit handler (for focusing to a GPX file)
        async function focusHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            focusOnStage();
        }
        focusButton.addEventListener('click', focusHandler);  // Associate submit handler with button
    
        // Create change stage position icon
        const changeStgPosIcon = document.createElement('i');
        changeStgPosIcon.classList.add('fa-solid', 'fa-sort');
        changeStgPosIcon.style.fontSize = '20px';
        changeStgPosIcon.style.lineHeight = '20px';
        changeStgPosIcon.style.width = '27px';
        changeStgPosIcon.style.height = '20px';
        changeStgPosIcon.style.display = 'inline-flex';
        changeStgPosIcon.style.alignItems = 'center';
        changeStgPosIcon.style.justifyContent = 'center';

        // Create submit button for change stage order
        const changeStgPosButton = document.createElement('button');
        changeStgPosButton.appendChild(changeStgPosIcon);
        changeStgPosButton.style.width = '32px';
        changeStgPosButton.style.height = '30px';
        changeStgPosButton.style.padding = '0';
        changeStgPosButton.style.display = 'flex';
        changeStgPosButton.style.alignItems = 'center';
        changeStgPosButton.style.justifyContent = 'center';
        changeStgPosButton.title = context.language === 'EN' ? 'Change stage position (in the list of stages)' : 'Modifier la position de l\'étape\n(dans la liste des étapes)';
        changeStgPosButton.addEventListener('click', (e) => {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            e.stopPropagation(); // Prevent click outside to close immediately

            // If the menu already exists, delete it
            let existingMenu = document.getElementById('order-menu');
            if (existingMenu) {
                existingMenu.remove();
                return;
            }

            // Create menu
            const menu = document.createElement('div');
            menu.id = 'order-menu';
            menu.style.position = 'absolute';
            menu.style.background = '#fff';
            menu.style.border = '1px solid #ccc';
            menu.style.padding = '5px';
            menu.style.zIndex = 1000;
            menu.style.boxShadow = '0 2px 6px rgba(0,0,0,0.15)';
            menu.style.borderRadius = '4px';
            menu.style.fontSize = '12px';

            // Position menu under button
            const rect = changeStgPosButton.getBoundingClientRect();
            menu.style.left = rect.left + 'px';
            menu.style.top = (rect.bottom + window.scrollY) + 'px';

            // Add the options
            const options = [
                { label: context.language === 'EN' ? "Move before" : "Placer avant", action: () => changeStagePosition('before') },
                { label: context.language === 'EN' ? "Move after" : "Placer après", action: () => changeStagePosition('after') },
                { label: context.language === 'EN' ? "Move first" : "Placer au début", action: () => changeStagePosition('first') },
                { label: context.language === 'EN' ? "Move last" : "Placer à la fin", action: () => changeStagePosition('last') }
            ];

            options.forEach(opt => {
                const item = document.createElement('div');
                item.textContent = opt.label;
                item.style.padding = '4px 8px';
                item.style.cursor = 'pointer';

                item.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    opt.action();
                    menu.remove();
                });

                item.addEventListener('mouseover', () => item.style.background = '#eee');
                item.addEventListener('mouseout', () => item.style.background = '');

                menu.appendChild(item);
            });

            document.body.appendChild(menu);

            //------------------------
            // Automatic menu closure
            //------------------------

            let inside = true;

            const setInside = () => inside = true;
            const setOutside = () => {
                inside = false;
                setTimeout(() => {
                    if (!inside) menu.remove();
                }, 150);
            };

            // Button hovering
            changeStgPosButton.addEventListener('pointerenter', setInside);
            changeStgPosButton.addEventListener('pointerleave', setOutside);

            // Survol du menu
            menu.addEventListener('pointerenter', setInside);
            menu.addEventListener('pointerleave', setOutside);

            // Close if the user clicks elsewhere
            const closeOnClickOutside = (ev) => {
                if (!menu.contains(ev.target) && ev.target !== changeStgPosButton) {
                    menu.remove();
                    document.removeEventListener('click', closeOnClickOutside);
                }
            };

            // Wait a tick to avoid immediate closure
            setTimeout(() => {
                document.addEventListener('click', closeOnClickOutside);
            }, 0);
        });
        buttonsContainer.appendChild(changeStgPosButton);

        // Create delete stage icon
        const dsIcon = document.createElement('i');
        dsIcon.classList.add('fa-regular', 'fa-trash-can');
        dsIcon.style.fontSize = '20px';
        dsIcon.style.lineHeight = '20px';
        dsIcon.style.width = '27px';
        dsIcon.style.height = '20px';
        dsIcon.style.display = 'inline-flex';
        dsIcon.style.alignItems = 'center';
        dsIcon.style.justifyContent = 'center';

        // Create submit button for deleting the stage
        const delStgButton = document.createElement('button');
        delStgButton.appendChild(dsIcon);
        delStgButton.style.width = '29px';
        delStgButton.style.height = '30px';
        delStgButton.style.padding = '0';
        delStgButton.style.display = 'flex';
        delStgButton.style.alignItems = 'center';
        delStgButton.style.justifyContent = 'center';
        delStgButton.title = context.language === 'EN' ? 'Delete stage' : 'Supprimer l\'étape';
        buttonsContainer.appendChild(delStgButton);

        // Define submit handler (for deleting the stage)
        async function delStgHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            if (confirm(context.language === 'EN' ? "Are you sure you want to delete the edited stage?" : "Etes-vous sûr de vouloir supprimer l'étape en cours d'édition ?")) 
                deleteStg(context.editedStage);
        }
        delStgButton.addEventListener('click', delStgHandler);  // Associate submit handler with button
    
        // Create quit edition icon
        const qeIcon = document.createElement('i');
        qeIcon.classList.add('fa-solid', 'fa-arrow-right-from-bracket');
        qeIcon.style.fontSize = '20px';
        qeIcon.style.lineHeight = '20px';
        qeIcon.style.width = '27px';
        qeIcon.style.height = '20px';
        qeIcon.style.display = 'inline-flex';
        qeIcon.style.alignItems = 'center';
        qeIcon.style.justifyContent = 'center';

        // Create submit button for quitting edit mode
        const quitEdtButton = document.createElement('button');
        quitEdtButton.appendChild(qeIcon);
        quitEdtButton.style.width = '29px';
        quitEdtButton.style.height = '30px';
        quitEdtButton.style.padding = '0';
        quitEdtButton.style.display = 'flex';
        quitEdtButton.style.alignItems = 'center';
        quitEdtButton.style.justifyContent = 'center';
        quitEdtButton.title = context.language === 'EN' ? 'Quit stage edition' : 'Quitter l\'édition de l\'étape';
        buttonsContainer.appendChild(quitEdtButton);

        // Define submit handler (for quitting edit mode)
        async function quitEdtHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            quitEditStage();
        }
        quitEdtButton.addEventListener('click', quitEdtHandler);  // Associate submit handler with button
       
        return [titleContainer, buttonsContainer];
    }

    //--------------------------------
    // Create general buttons control
    //--------------------------------
    function createGenButtonsControl() {
        // Create title division
        const titleContainer = document.createElement('div');
        titleContainer.style.display = 'flex';
        titleContainer.style.alignItems = 'center';
        titleContainer.style.gap = '8px';

        // Create global label
        const globalLabel = document.createElement('span');
        globalLabel.textContent = context.language === 'EN' ? 'Global actions' : 'Actions générales';
        globalLabel.style.fontSize = '14px';
        globalLabel.style.fontWeight = 'bold';
        globalLabel.style.whiteSpace = 'pre-line';
        titleContainer.appendChild(globalLabel);

        // Create buttons division
        const buttonsContainer = document.createElement('div');
        buttonsContainer.style.display = 'flex';
        buttonsContainer.style.alignItems = 'center';
        buttonsContainer.style.gap = '8px';

        // Create create new stage icon
        const nstIcon = document.createElement('i');
        nstIcon.classList.add('fa-solid', 'fa-route');
        nstIcon.style.fontSize = '20px';
        nstIcon.style.lineHeight = '20px';
        nstIcon.style.width = '27px';
        nstIcon.style.height = '20px';
        nstIcon.style.display = 'inline-flex';
        nstIcon.style.alignItems = 'center';
        nstIcon.style.justifyContent = 'center';

        // Create button for creating a new stage
        const newStgButton = document.createElement('button');
        newStgButton.appendChild(nstIcon);
        newStgButton.style.width = '29px';
        newStgButton.style.height = '30px';
        newStgButton.style.padding = '0';
        newStgButton.style.display = 'flex';
        newStgButton.style.alignItems = 'center';
        newStgButton.style.justifyContent = 'center';
        newStgButton.title = context.language === 'EN' ? 'Start creating new stage' : 'Démarrer la création d\'une nouvelle étape';
        buttonsContainer.appendChild(newStgButton);

        // Define submit handler (for creating a new stage)
        async function newStgHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }

            if (context.editedStage !== null)
                quitEditStage();
            else if (context.editedIntPl !== null)
                quitEditIntPl();

            setEnv4EdtStg(null);    // Start editing a new stage
        }
        newStgButton.addEventListener('click', newStgHandler);  // Associate submit handler with button
    
        // Create new interest place icon
        const nintPlIcon = document.createElement('i');
        nintPlIcon.classList.add('fa-solid', 'fa-star');
        nintPlIcon.style.fontSize = '20px';
        nintPlIcon.style.lineHeight = '20px';
        nintPlIcon.style.width = '27px';
        nintPlIcon.style.height = '20px';
        nintPlIcon.style.display = 'inline-flex';
        nintPlIcon.style.alignItems = 'center';
        nintPlIcon.style.justifyContent = 'center';

        // Create button for creating a new interest place
        const newIntPlButton = document.createElement('button');
        newIntPlButton.appendChild(nintPlIcon);
        newIntPlButton.style.width = '29px';
        newIntPlButton.style.height = '30px';
        newIntPlButton.style.padding = '0';
        newIntPlButton.style.display = 'flex';
        newIntPlButton.style.alignItems = 'center';
        newIntPlButton.style.justifyContent = 'center';
        newIntPlButton.title = context.language === 'EN' ? 'Start creating new interest place' : 'Démarrer la création d\'un nouveau lieu d\'intérêt';
        buttonsContainer.appendChild(newIntPlButton);

        // Define submit handler (for creating a new interest place)
        async function newIntPlHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            if (context.editedStage !== null)
                quitEditStage();
            else if (context.editedIntPl !== null)
                quitEditIntPl();

            setEnv4EdtIntPl(null);    // Start editing a new interest place
        }
        newIntPlButton.addEventListener('click', newIntPlHandler);  // Associate submit handler with button
    
        // Create import icon
        const importIcon = document.createElement('i');
        importIcon.classList.add('fa-solid', 'fa-file-import');
        importIcon.style.fontSize = '20px';
        importIcon.style.lineHeight = '20px';
        importIcon.style.width = '27px';
        importIcon.style.height = '20px';
        importIcon.style.display = 'inline-flex';
        importIcon.style.alignItems = 'center';
        importIcon.style.justifyContent = 'center';

        // Create submit button for importing a GPX file
        const importGPXButton = document.createElement('button');
        importGPXButton.appendChild(importIcon);
        importGPXButton.style.width = '29px';
        importGPXButton.style.height = '30px';
        importGPXButton.style.padding = '0';
        importGPXButton.style.display = 'flex';
        importGPXButton.style.alignItems = 'center';
        importGPXButton.style.justifyContent = 'center';
        importGPXButton.title = context.language === 'EN' ? 'Import route from GPX file' : 'Importer un itinéraire d\'un fichier GPX';        
        buttonsContainer.appendChild(importGPXButton);

        // Define submit handler (for exporting to a GPX file)
        async function importGPXHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            importRouteFromGPX();
        }
        importGPXButton.addEventListener('click', importGPXHandler);  // Associate submit handler with button

        // Create export icon
        const exportIcon = document.createElement('i');
        exportIcon.classList.add('fa-solid', 'fa-file-export');
        exportIcon.style.fontSize = '20px';
        exportIcon.style.lineHeight = '20px';
        exportIcon.style.width = '27px';
        exportIcon.style.height = '20px';
        exportIcon.style.display = 'inline-flex';
        exportIcon.style.alignItems = 'center';
        exportIcon.style.justifyContent = 'center';

        // Create submit button for exporting to a GPX file
        const exportGPXButton = document.createElement('button');
        exportGPXButton.appendChild(exportIcon);
        exportGPXButton.style.width = '29px';
        exportGPXButton.style.height = '30px';
        exportGPXButton.style.padding = '0';
        exportGPXButton.style.display = 'flex';
        exportGPXButton.style.alignItems = 'center';
        exportGPXButton.style.justifyContent = 'center';
        exportGPXButton.title = context.language === 'EN' ? 'Export route to GPX file' : 'Exporter l\'itinéraire dans un fichier GPX';
        buttonsContainer.appendChild(exportGPXButton);

        // Define submit handler (for exporting to a GPX file)
        async function exportGPXHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            exportRouteToGPX();
        }
        exportGPXButton.addEventListener('click', exportGPXHandler);  // Associate submit handler with button
    
        // Create focus icon
        const focusIcon = document.createElement('i');
        focusIcon.classList.add('fa-solid', 'fa-arrows-to-circle');
        focusIcon.style.fontSize = '20px';
        focusIcon.style.lineHeight = '20px';
        focusIcon.style.width = '27px';
        focusIcon.style.height = '20px';
        focusIcon.style.display = 'inline-flex';
        focusIcon.style.alignItems = 'center';
        focusIcon.style.justifyContent = 'center';

        // Create submit button for focusing to a GPX file
        const focusButton = document.createElement('button');
        focusButton.appendChild(focusIcon);
        focusButton.style.width = '29px';
        focusButton.style.height = '30px';
        focusButton.style.padding = '0';
        focusButton.style.display = 'flex';
        focusButton.style.alignItems = 'center';
        focusButton.style.justifyContent = 'center';
        focusButton.title = context.language === 'EN' ? 'Focus on route' : 'Focaliser sur l\'itinéraire';
        buttonsContainer.appendChild(focusButton);

        // Define submit handler (for focusing to a GPX file)
        async function focusHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            focusOnRoute();
        }
        focusButton.addEventListener('click', focusHandler);  // Associate submit handler with button
    
        // Create undo icon
        const undoIcon = document.createElement('i');
        undoIcon.classList.add('fa-solid', 'fa-arrow-left');
        undoIcon.style.fontSize = '20px';
        undoIcon.style.lineHeight = '20px';
        undoIcon.style.width = '27px';
        undoIcon.style.height = '20px';
        undoIcon.style.display = 'inline-flex';
        undoIcon.style.alignItems = 'center';
        undoIcon.style.justifyContent = 'center';

        // Create button for undoing last action
        const undoButton = document.createElement('button');
        undoButton.appendChild(undoIcon);
        undoButton.style.width = '29px';
        undoButton.style.height = '30px';
        undoButton.style.padding = '0';
        undoButton.style.display = 'flex';
        undoButton.style.alignItems = 'center';
        undoButton.style.justifyContent = 'center';
        undoButton.title = context.language === 'EN' ? 'Undo last action' : 'Défaire la dernière action';
        buttonsContainer.appendChild(undoButton);

        // Define submit handler (for exporting to a GPX file)
        async function undoHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            const cmd = undoStack.pop();
            if (!cmd) 
                return;
            cmd.undo();
            redoStack.push(cmd);
        }
        undoButton.addEventListener('click', undoHandler);  // Associate submit handler with button
    
        // Create redo icon
        const redoIcon = document.createElement('i');
        redoIcon.classList.add('fa-solid', 'fa-arrow-right');
        redoIcon.style.fontSize = '20px';
        redoIcon.style.lineHeight = '20px';
        redoIcon.style.width = '27px';
        redoIcon.style.height = '20px';
        redoIcon.style.display = 'inline-flex';
        redoIcon.style.alignItems = 'center';
        redoIcon.style.justifyContent = 'center';

        // Create button for redoing last action
        const redoButton = document.createElement('button');
        redoButton.appendChild(redoIcon);
        redoButton.style.width = '29px';
        redoButton.style.height = '30px';
        redoButton.style.padding = '0';
        redoButton.style.display = 'flex';
        redoButton.style.alignItems = 'center';
        redoButton.style.justifyContent = 'center';
        redoButton.title = context.language === 'EN' ? 'Redo last action' : 'Refaire la dernière action';
        buttonsContainer.appendChild(redoButton);

        // Define submit handler (for exporting to a GPX file)
        async function redoHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            const cmd = redoStack.pop();
            if (!cmd) 
                return;
            cmd.redo();
            undoStack.push(cmd);
        }
        redoButton.addEventListener('click', redoHandler);  // Associate submit handler with button
    
        // Create reset route icon
        const resetIcon = document.createElement('i');
        resetIcon.classList.add('fa-solid', 'fa-arrow-rotate-left');
        resetIcon.style.fontSize = '20px';
        resetIcon.style.lineHeight = '20px';
        resetIcon.style.width = '27px';
        resetIcon.style.height = '20px';
        resetIcon.style.display = 'inline-flex';
        resetIcon.style.alignItems = 'center';
        resetIcon.style.justifyContent = 'center';

        // Create submit button for resetting the route
        const resetRteButton = document.createElement('button');
        resetRteButton.appendChild(resetIcon);
        resetRteButton.style.width = '29px';
        resetRteButton.style.height = '30px';
        resetRteButton.style.padding = '0';
        resetRteButton.style.display = 'flex';
        resetRteButton.style.alignItems = 'center';
        resetRteButton.style.justifyContent = 'center';
        resetRteButton.title = context.language === 'EN' ? 'Reset route' : 'Réinitialiser l\'itinéraire';
        buttonsContainer.appendChild(resetRteButton);

        // Define submit handler (for resetting the route)
        async function resetRteHandler() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            if (confirm(context.language === 'EN' ? "Are you sure you want to reset the route?" : "Etes-vous sûr de vouloir réinitialiser l'itinéraire ?")) 
                resetRoute();
        }
        resetRteButton.addEventListener('click', resetRteHandler);  // Associate submit handler with button
    
        return [titleContainer, buttonsContainer];
    }

    //-----------------------------
    // Create display info control
    //-----------------------------
    function createHelpControl() {
        // Create help button
        const helpButton = document.createElement('button');
        helpButton.textContent = context.language === 'EN' ? 'Help' : 'Aide';
        helpButton.style.width = '40px';
        helpButton.style.marginLeft = 'auto';

        // Define submit handler (button)
        function helpHandler() {
            const w = window.open('', '_blank');
            w.document.title = context.language === 'EN' ? 'GPX Route Planner – Help' : 'Planificateur d’Itinéraires GPX – Aide';
            w.document.body.innerHTML = context.language === 'EN' ? getHelpContentEn() : getHelpContentFr();
            w.document.close();
        }
        helpButton.addEventListener('click', helpHandler);  // Associate handler with button

        return helpButton;
    }

    //-----------------------------------
    // Create new empty interest place
    //-----------------------------------
    function createNewEmptyIntPl() {
        const intPl = {  // New empty interest place
            name: null,     // Remarkable place name
            color: context.intPlDefaultColor,    // Color
            marker: null,    // Marker
            infoPop: null,  // Information to be displayed when requested about the stage
            evtList: []    // Event list
        };
    
        return intPl;
    }

    //------------------------
    // Create new empty stage
    //------------------------
    function createNewEmptyStage() {
        const stage = {     // New empty stage
            name: null,     // Stage name
            color: context.stageDefaultColor,    // Stage color
            points: [],     // Points defined by the user (not calculated by the router). Represented by circle markers on the map
            sections: [],   // Sections between points (straight or calculated by router). Represented by polylines on the map
            distance: 0,    // Stage length
            ascent: null,   // Stage ascent
            descent: null,  // Stage descent
            infoPop: null   // Information to be displayed when requested about the stage
        };
    
        return stage;
    }

    //--------------------------
    // Create map style control
    //--------------------------
    function createMapStyleControl(map) {
        // Create division
        const container = L.DomUtil.create('div');
        container.style.display = 'flex';
        container.style.alignItems = 'center';
        container.style.gap = '6px';

        // Create label
        const label = L.DomUtil.create('label', '', container);
        label.textContent = context.language === 'EN' ? 'Map style:' : 'Style de carte :';
        label.style.fontSize = '12px';

        // Create selection box
        const select = L.DomUtil.create('select', '', container);
        const labels = baseMapLabels[context.language];
        Object.keys(baseMaps).forEach(key => {
            const option = document.createElement('option');
            option.value = key;            // stored string
            option.textContent = labels[key];      // displayed label
            select.appendChild(option);
        });

        // Restore selection
        select.value = context.baseMap;

        // Disable when other operation in process
        select.addEventListener('mousedown', e => {
            if (context.operationInProcess) {
                e.preventDefault();
            }
        });

        // Handle selection changes
        select.onchange = function () {
            Object.values(baseMaps).forEach(layer => {
                if (map.hasLayer(layer)) map.removeLayer(layer);
            });
            context.baseMap = this.value;
            setCookie("BaseMap", context.baseMap, 60);
            if (context.baseMap === 'hiking' || context.baseMap === 'cycling')
                baseMaps.osm.addTo(map);
            baseMaps[context.baseMap].addTo(map);
        };

        return container;
    }

    //-------------------------------
    // Create router profile control
    //-------------------------------
    function createRouterProfileControl() {
        // Create division
        const container = L.DomUtil.create('div');
        container.style.display = 'flex';
        container.style.alignItems = 'center';
        container.style.gap = '6px';

        // Create label
        const label = L.DomUtil.create('label', '', container);
        label.textContent = context.language === 'EN' ? 'Travel mode:' : 'Mode de voyage :';
        label.style.fontSize = '12px';

        // Create selection box
        const select = L.DomUtil.create('select', '', container);
        Object.entries(context.language === 'EN' ? routerProfilesEnLabels : routerProfilesFrLabels).forEach(([labelText, value]) => {
            const option = document.createElement('option');
            option.value = value;              // stored string
            option.textContent = labelText;    // displayed label
            select.appendChild(option);
        });

        // Restore selection
        select.value = context.routerProfile;

        // Disable when other operation in process
        select.addEventListener('mousedown', e => {
            if (context.operationInProcess) {
                e.preventDefault();
            }
        });

        // Handle selection changes
        select.onchange = function () {
            context.routerProfile = this.value; // ✔ string stored
            setCookie("RouterProfile", context.routerProfile, 60);
        };

        return container;
    }

    //---------------------------------
    // Delete first point of the stage
    //---------------------------------
    function deleteFirstPt() {
        context.operationInProcess = true;
            
        if (context.editedStage === null) {
            context.operationInProcess = false;

            return;
        }

        const i = context.editedStage;  // Retrieve stage to be edited
        const stage = stages[i];

        let sectionPoints0 = null;
        const point0 = stage.points[0].marker.getLatLng(); 

        if (stage.points.length > 1)  // Stage has more than one point
            sectionPoints0 = stage.sections[0].polyline.getLatLngs();

        const beforeState = { section: sectionPoints0, point: point0 };
        const afterState = null;
        execute(new DeleteFirstPoint(stage, i, beforeState, afterState));        

        context.operationInProcess = false;
    }

    //--------------------------------
    // Delete last point of the stage
    //--------------------------------
    function deleteLastPt() {
        context.operationInProcess = true;
            
        if (context.editedStage === null) {
            context.operationInProcess = false;

            return;
        }

        // Retrieve stage and point to be edited
        const i = context.editedStage;
        const stage = stages[i];

        let sectionPoints0 = null;
        const point0 = stage.points[stage.points.length - 1].marker.getLatLng(); 

        if (stage.points.length > 1)  // Stage has more than one point
            sectionPoints0 = stage.sections[stage.points.length - 2].polyline.getLatLngs();

        const beforeState = { section: sectionPoints0, point: point0 };
        const afterState = null;
        execute(new DeleteLastPoint(stage, i, beforeState, afterState));        

        context.operationInProcess = false;
    }

    //-------------------------
    // Delete interest place
    //-------------------------
    function deleteIntPl(i) {
        context.operationInProcess = true;
            
        if (i === null || i < 0 || i > interestPlaces.length - 1) {
            context.operationInProcess = false;

            return;
        }

        const intPl = interestPlaces[i];

        const beforeState = { point: intPl.marker.getLatLng(), name: intPl.name, color: intPl.color };
        const afterState = { };
        execute(new DoubleClickIntPl2RemoveIt(intPl, i, beforeState, afterState));

        context.operationInProcess = false;
    }

    //--------------
    // Delete stage
    //--------------
    function deleteStg(i) {
        context.operationInProcess = true;
            
        if (i === null) { 
            context.operationInProcess = false;

            return;
        }

        const stage = stages[i];

        const beforeState = null;
        const afterState = null;
        execute(new DeleteStage(stage, i, beforeState, afterState));        

        context.operationInProcess = false;
    }

    //-------------------------------------------------------------------
    // Create/recreate control to display global information about route 
    //-------------------------------------------------------------------
    function displayGlobalInfo() {
        if (!context.stageNRouteDataDisplayed) 
            return;

        if (context.globalInfoControl)
            context.globalInfoControl.remove();

        let stageNb = stages.length;
        if (context.editedStage !== null && context.editedStage !== undefined && stages[context.editedStage]?.points?.length === 0) 
            stageNb--;

        if (stageNb < 1) 
            return;

        context.globalInfoControl = L.control({ position: 'bottomleft' });  // Create new menu control

        context.globalInfoControl.onAdd = function(map) {      // Set content into menu control            
            // Create white box hosting the menu
            const wrapper = L.DomUtil.create('div', 'leaflet-bar unified-control');
            wrapper.style.background = 'white';
            wrapper.style.padding = '8px';
            wrapper.style.display = 'flex';
            wrapper.style.flexDirection = 'column';
            wrapper.style.gap = '8px';
            wrapper.style.minWidth = '100px';
            wrapper.style.maxWidth = '500px';
            wrapper.style.width = '100%';
            
            // Prevent map interaction
            L.DomEvent.disableClickPropagation(wrapper);

            // Create title
            const title = L.DomUtil.create('div', 'menu-title', wrapper);
            title.innerHTML = context.language === 'EN' ? 'Global route data' : 'Données générales<br> de l\'itinéraire';
            title.style.fontSize = '18px';
            title.style.fontWeight = 'bold';
            title.style.marginBottom = '4px';

            // Add number of stages
            const container = document.createElement('div');
            container.style.display = "inline-block";
            container.style.whiteSpace = "pre";
            container.style.alignItems = 'center';
            container.style.gap = '8px';

            let label = document.createElement('strong');
            label.textContent = context.language === 'EN' ? 'Number of stages: ' : 'Nombre d\'étapes : ';
            container.appendChild(label);
            container.append(
                document.createTextNode(stageNb),
                document.createElement("br")
            );
 
            wrapper.appendChild(container);

            let distance = 0;
            stages.forEach(stage => {
                distance += stage.distance;
            });

            if (distance > 0) {
                label = document.createElement('strong');
                label.textContent = context.language === 'EN' ? 'Distance: ' : 'Distance : ';
                container.appendChild(label);
                container.append(
                    document.createTextNode(
                        `${context.language === 'EN'
                            ? (context.measurementUnits === 'ME' ? distance.toFixed(3) : (distance/1.609344).toFixed(3))
                            : (context.measurementUnits === 'ME' ? distance.toFixed(3) : (distance/1.609344).toFixed(3)).replace('.', ',')
                        } ${context.measurementUnits === 'ME' ? 'km' : 'mi'}`
                    ),
                    document.createElement("br")
                );
    
                wrapper.appendChild(container);
            }

            let elevation = null;
            if (stages[0].points.length > 0)
                elevation = stages[0].points[0].marker.getLatLng().alt;
            else
                elevation = stages[1].points[0].marker.getLatLng().alt;
            let elevation2 = null;
            if (stages.length > 1 || (stages.length == 1 && stages[0].points.length > 1)) {
                let stage = stages[stages.length - 1];
                if (stage.points.length < 1)
                    stage = stages[stages.length - 2];
                elevation2 = stage.points[stage.points.length - 1].marker.getLatLng().alt;
            }

            label = document.createElement('strong');
            label.textContent = 'Altitude' + (context.language === 'EN' ? ': ' : ' : ');
            container.appendChild(label);

            const arrow = document.createElement("span");
            arrow.textContent = "\u2192";
            arrow.style.display = "inline-block";
            arrow.style.transform = "scale(1.4)";   // visually bigger
            arrow.style.transformOrigin = "bottom";
            arrow.style.lineHeight = "1";           // prevents line stretching

            container.append(
                document.createTextNode(
                    `${elevation !== null && elevation !== undefined
                        ? context.measurementUnits === 'ME' 
                            ? `${Math.round(elevation)} m` 
                            : `${Math.round(elevation/0.3048)} ft`                 
                        : '?'
                    }`
                )
            );

            if (stages.length > 1 || (stages.length == 1 && stages[0].points.length > 1)) {
                container.append(
                    document.createTextNode(" "),   // ← space BEFORE arrow
                    arrow,
                    document.createTextNode(" "),   // ← space AFTER arrow                
                    document.createTextNode(
                        ` ${elevation2 !== null && elevation2 !== undefined
                            ? context.measurementUnits === 'ME' 
                                ? `${Math.round(elevation2)} m` 
                                : `${Math.round(elevation2/0.3048)} ft`                 
                            : '?'
                        }`
                    )
                );
            }

            container.append(
                document.createElement("br")
            );

            wrapper.appendChild(container);

            if (distance > 0) {
                let ascent = null;
                let descent = null;
                stages.forEach(stage => {
                    if (stage.ascent != null) {
                        if (ascent == null)
                            ascent = stage.ascent;
                        else
                            ascent += stage.ascent;
                    }
                    if (stage.descent != null) {
                        if (descent == null)
                            descent = stage.descent;
                        else
                            descent += stage.descent;
                    }
                });

                label = document.createElement('strong');
                label.textContent = context.language === 'EN' ? 'Elevation: ' : 'Dénivelé : ';
                container.appendChild(label);

                const uparrow = document.createElement("span");
                uparrow.textContent = "\u2191";
                uparrow.style.display = "inline-block";
                uparrow.style.transform = "scale(1.4)";   // visually bigger
                uparrow.style.transformOrigin = "bottom";
                uparrow.style.lineHeight = "1";           // prevents line stretching

                container.append(
                    uparrow,
                    document.createTextNode(" "),   // ← space AFTER arrow
                    document.createTextNode(
                        `${ascent !== null
                            ? `${context.measurementUnits === 'ME'
                                ? `${Math.round(ascent)} m`
                                : `${Math.round(ascent/0.3048)} ft`
                            }`
                            : `?`
                        }`
                    )
                );

                const dnarrow = document.createElement("span");
                dnarrow.textContent = "\u2193";
                dnarrow.style.display = "inline-block";
                dnarrow.style.transform = "scale(1.4)";   // visually bigger
                dnarrow.style.transformOrigin = "bottom";
                dnarrow.style.lineHeight = "1";           // prevents line stretching

                container.append(
                    document.createTextNode(" "),   // ← space BEFORE arrow
                    dnarrow,
                    document.createTextNode(" "),   // ← space AFTER arrow
                    document.createTextNode(
                        `${descent !== null
                            ? `${context.measurementUnits === 'ME'
                                ? `${Math.round(-descent)} m`
                                : `${Math.round(-descent/0.3048)} ft`
                            }`
                            : `?`
                        }`
                    )
                );

                wrapper.appendChild(container);
            }

            return wrapper;
        }

        context.globalInfoControl.addTo(map);
    }

    //-----------------------------------------------------------------------------
    // Create/recreate control to display mouse coordinates (latitude & longitude) 
    //-----------------------------------------------------------------------------
    function displayMouseCoordinates(e, latlng) {
        if (!e.target || !e.target.closest)
            return;

        context.mouseCoordinates = latlng;
        context.mouseEvent = e;

        if (context.mouseCoordControl) {
            context.mouseCoordControl.remove();
            context.mouseCoordControl = null;
        }

        const overMap = map.getContainer().contains(e.target);  // Pointer is on map OR on any map layer
     
        const overControl =                                     // Pointer is on control (zoom, geoloc, menu, etc.)
            e.target.closest('.leaflet-control') ||
            e.target.closest('.leaflet-control-row');

        const overPopup = e.target.closest('.leaflet-popup');   // Pointer is on popup

        const overSidePanel = e.target.closest('#sidePanel');

        // Do not display coordinates if mouse pointer is not on map, polyline or marker
        if (!overMap || overControl || overPopup || overSidePanel) {
            if (context.mouseCoordControl) {
                context.mouseCoordinates = null;
                context.mouseCoordControl.remove();
                context.mouseCoordControl = null;
            }
            return;
        }
        const lat = latlng.lat;
        const lng = latlng.lng;

        context.mouseCoordControl = L.control({ position: 'bottomright' });  // Create new menu control

        context.mouseCoordControl.onAdd = function(map) {      // Set content into menu control            
            // Create white box hosting the menu
            const wrapper = L.DomUtil.create('div', 'leaflet-bar unified-control');
            wrapper.style.background = 'white';
            wrapper.style.padding = '8px';
            wrapper.style.display = 'flex';
            wrapper.style.flexDirection = 'column';
            wrapper.style.gap = '8px';
            wrapper.style.maxWidth = '300px';
            
            // Prevent map interaction
            L.DomEvent.disableClickPropagation(wrapper);

            // Add number of coordinates
            const container = document.createElement('div');
            container.style.display = "inline-block";
            container.style.whiteSpace = "pre";
            container.style.alignItems = 'center';
            container.style.gap = '8px';

            container.innerHTML =
                `${context.language === 'EN'
                    ? "<strong>" + latToDMS(lat) + ", " + lngToDMS(lng) + "</strong>" + " (" + lat.toFixed(6) + ", " + lng.toFixed(6) + ")"
                    : "<strong>" + latToDMS(lat) + ", " + lngToDMS(lng) + "</strong>" + 
                        " (" + lat.toFixed(6).replace('.', ',') + ", " + lng.toFixed(6).replace('.', ',') + ")"
                }`;
 
            wrapper.appendChild(container);

            return wrapper;
        }

        context.mouseCoordControl.addTo(map);
    }

    //--------------------------------------------------
    // Create/recreate control to display route profile 
    //--------------------------------------------------
    function displayRouteProfile() {
        if (!context.stageNRouteProfileDisplayed) 
            return;

        let pointsNb = 0;
        stages.forEach(stage => {
            pointsNb = Math.max(pointsNb, stage.points.length);
        });
        if (pointsNb < 2)
            return;

        let yMin = null;
        let yMax = null;
        [yMin, yMax] = calculateRouteProfile();
        if (typeof yMin === 'undefined' || typeof yMax === 'undefined')
            return;

        if (!context.routeProfileControl) {
            const corners = map._controlCorners;
            const container = map._controlContainer;

            corners.bottomcenter = L.DomUtil.create('div', 'leaflet-bottom leaflet-center', container);

            context.routeProfileControl = L.control({ position: 'bottomcenter' });  // Create new menu control

            context.routeProfileControl.onAdd = function (map) {      // Set content into menu control            
                // Create white box hosting the menu
                const wrapper = L.DomUtil.create('div', 'leaflet-bar unified-control');
                wrapper.style.background = 'white';
                wrapper.style.padding = '8px';
                wrapper.style.display = 'flex';
                wrapper.style.flexDirection = 'column';
                wrapper.style.gap = '8px';
                //wrapper.style.minWidth = '100px';
                //wrapper.style.maxWidth = '700px';
                wrapper.style.width = '700px';
                
                // Prevent map interaction
                L.DomEvent.disableClickPropagation(wrapper);

                // Create title
                const title = L.DomUtil.create('div', 'menu-title', wrapper);
                title.textContent = context.language === 'EN' ? 'Route profile' : 'Profil de l\'itinéraire';
                title.style.fontSize = '18px';
                title.style.fontWeight = 'bold';
                title.style.marginBottom = '4px';

                let yBottom = Math.round((yMin - (yMax - yMin) * 0.08)/5)*5;
                if (yBottom >= yMin)
                    yBottom = yMin - 5;
                if (yBottom < 0 && yMin >= 0)
                    yBottom = 0;

                let yTop = Math.round((yMax + (yMax - yMin) * 0.08)/5)*5;
                if (yTop <= yMax)
                    yTop = yMax + 5;

                const canvas = L.DomUtil.create('canvas', '', wrapper);
                canvas.id = "routeProfile";
                canvas.width = 700;
                canvas.height = 150;

                canvas.addEventListener('mouseleave', () => {
                    if (context.routeProfileMapMarker) {
                        context.routeProfileMapMarker.remove();
                        context.routeProfileMapMarker = null;
                    }
                });

                context.routeProfileChart = new Chart(canvas, {
                    type: "line",
                    data: {
                        datasets: [{
                            label: "Altitude",
                            data: context.routeProfileChartPoints,
                            spanGaps: false,
                            backgroundColor:"rgba(0,0,255,1.0)",
                            borderColor: colors.blue.deep,
                            borderWidth: 4,
                            fill: false,
                            tension: 0.4,
                            pointRadius: 0,       // hide dots
                            pointHoverRadius: 0   // hide hover dots
                        }]
                    },
                    options: {
                        scales: {
                            x: {
                                type: "linear",
                                position: "bottom",
                                ticks: {
                                    //stepSize: 1
                                },
                                title: {
                                    display: true,
                                    text: context.measurementUnits === 'ME' ? "km" : "mi"
                                },
                                min: 0
                            },
                            y: {
                                title: {
                                    display: false
                                },
                                min: yBottom,
                                max: yTop,
                                afterFit: function(scale) {
                                    scale.width = 60;
                                },
                                ticks: {
                                    //precision: 0,   // Prevent unneeded roundings
                                    //stepSize: 0.5
                                }
                            }
                        },
                        onHover: (event, elements, chart) => {
                            const {chartArea} = chart;

                            const x = event.x;
                            const y = event.y;

                            const inside =
                                x >= chartArea.left &&
                                x <= chartArea.right &&
                                y >= chartArea.top &&
                                y <= chartArea.bottom;

                            if (!inside) {
                                // Cursor is outside chart → remove marker
                                if (context.routeProfileMapMarker) {
                                    context.routeProfileMapMarker.remove();
                                    context.routeProfileMapMarker = null;
                                }
                                return;
                            }

                            if (!elements.length) {
                                if (context.routeProfileMapMarker) {
                                    context.routeProfileMapMarker.remove();   // Remove marker from Leaflet map
                                    context.routeProfileMapMarker = null;
                                }
                                return;
                            }

                            const idx = elements[0].index;
                            if (context.routeProfileIndexes[idx] != null)
                                updateRouteProfileMapMarker(context.routeProfileIndexes[idx].stageNum, context.routeProfileIndexes[idx].sectNum, context.routeProfileIndexes[idx].ptNum);       // Create/move marker on Leaflet map
                        },
                        interaction: {
                            mode: 'nearest',
                            intersect: false
                        },
                        elements: {
                            point: {
                                radius: 0,          // keep invisible
                                hoverRadius: 10,    // larger detection zone
                                hitRadius: 20       // ← key parameter
                            }
                        },
                        plugins: {
                            legend: {display: false},
                            tooltip: {
                                backgroundColor: 'white',
                                titleColor: '#000',
                                bodyColor: '#000',
                                borderColor: '#ccc',
                                borderWidth: 1,
                                displayColors: false,   // ← removes blue square
                                
                                callbacks: {
                                    title: function(tooltipItems) {
                                        const x = tooltipItems[0].parsed.x;   // the real distance
                                        if (x == null) 
                                            return "";                              
                                        const title = context.language === 'EN' ? 'Distance: ' : 'Distance : ';
                                        const unit  = context.measurementUnits === 'ME' ? ' km' : ' mi';
                                        return title + x.toFixed(3) + unit;
                                    },
                                    label: function(tooltipItem) {
                                        const y = tooltipItem.parsed.y;
                                        if (y == null) 
                                            return "";                              
                                        const label = context.language === 'EN' ? 'Altitude: ' : 'Altitude : ';
                                        const unit  = context.measurementUnits === 'ME' ? ' m' : ' ft';
                                        return label + y.toFixed(0) + unit;
                                    },
                                    afterLabel: function(tooltipItem) {
                                        const gradient = calculateGradient(tooltipItem.dataIndex, context.routeProfileChartPoints);
                                        if (gradient !== "") {
                                            let afterLabel = context.language === 'EN' ? 'Gradient: ' : 'Pente : ';
                                            afterLabel += gradient;
                                            afterLabel += context.language === 'EN' ? '%' : ' %';
                                            return afterLabel;
                                        }
                                    }
                                }
                            },
                            gapSeparators: {
                                color: 'rgba(0,0,0,0.4)',
                                width: 2,
                                dash: [5, 5]
                            }
                        }
                    },
                    plugins: [
                        {
                            id: 'yLabel',
                            afterDraw(chart) {
                                const { ctx, chartArea } = chart;
                                ctx.save();
                                ctx.font = "14px sans-serif";
                                ctx.fillStyle = "#333";
                                ctx.textAlign = "center";
                                ctx.fillText(
                                    context.measurementUnits === 'ME' ? "m" : "ft",
                                    chartArea.left - 50,
                                    (chartArea.top + chartArea.bottom) / 2
                                );
                                ctx.restore();
                            }
                        },
                        {
                            id: 'hoverPoint',
                            afterDraw(chart) {
                                const active = chart.getActiveElements();
                                if (!active.length) 
                                    return;

                                const {ctx} = chart;
                                const el = active[0].element;

                                ctx.save();
                                ctx.beginPath();
                                ctx.arc(el.x, el.y, 4, 0, 2 * Math.PI);
                                ctx.fillStyle = "red";
                                ctx.fill();
                                ctx.restore();
                            }
                        },
                        {
                            id: 'gapSeparators',
                            afterDatasetsDraw(chart, args, options) {

                                const ctx = chart.ctx;
                                const data = chart.data.datasets[0].data;
                                const xScale = chart.scales.x;
                                const { top, bottom } = chart.chartArea;

                                ctx.save();
                                ctx.strokeStyle = options.color || 'rgba(0,0,0,0.4)';
                                ctx.lineWidth = options.width || 1;
                                ctx.setLineDash(options.dash || [5, 5]);

                                data.forEach((pt, idx) => {

                                    // Detect gap
                                    if (pt.x === null && pt.y === null) {

                                        // Use previous real point's x-value
                                        const prev = data[idx - 1];
                                        if (!prev || prev.x == null) 
                                            return;

                                        const x = xScale.getPixelForValue(prev.x);

                                        ctx.beginPath();
                                        ctx.moveTo(x, top);
                                        ctx.lineTo(x, bottom);
                                        ctx.stroke();
                                    }
                                });

                                ctx.restore();
                            }
                        }
                    ]
                });

                return wrapper;
            };

            context.routeProfileControl.addTo(map);     // Add menu control to map
        } else {
            const title = context.routeProfileControl._container.getElementsByClassName('menu-title')[0];
            title.textContent = context.language === 'EN' ? 'Route profile' : 'Profil de l\'itinéraire';
            
            let yBottom = Math.round((yMin - (yMax - yMin) * 0.08)/5)*5;
            if (yBottom >= yMin)
                yBottom = yMin - 5;
            if (yBottom < 0 && yMin >= 0)
                yBottom = 0;

            let yTop = Math.round((yMax + (yMax - yMin) * 0.08)/5)*5;
            if (yTop <= yMax)
                yTop = yMax + 5;

            context.routeProfileChart.data.datasets[0].data = context.routeProfileChartPoints;
            context.routeProfileChart.options.scales.y.min = yBottom;
            context.routeProfileChart.options.scales.y.max = yTop;
            context.routeProfileChart.options.scales.x.title.text = context.measurementUnits === 'ME' ? "km" : "mi";
            context.routeProfileChart.update();
        }

        //-------------------------
        // Calculate route profile  
        //-------------------------
        /*function calculateRouteProfile() {
            let dist = 0;
            context.routeProfileChartPoints = [];
            context.routeProfileIndexes = [];
            context.routeProfileChartRevIdx = [];
            let yMin = null;
            let yMax = null;
            let k = -1;

            stages.forEach((stage, h) => {
                if (stage.points.length === 0) 
                    return;
                if (h > 0) {
                    k++;
                    context.routeProfileChartPoints.push({ x: null, y: null });
                    context.routeProfileIndexes.push(null);
                }
                
                // Register first point
                let alt = context.measurementUnits === 'ME' ? stage.points[0].marker.getLatLng().alt : stage.points[0].marker.getLatLng().alt/0.3048;
                context.routeProfileChartPoints.push({ x: dist, y: alt });
                context.routeProfileIndexes.push({ stageNum: h, sectNum: 0, ptNum: 0 });
                
                // Find min and max altitudes
                if (yMin != null) {
                    if (alt < yMin) yMin = alt;
                    if (alt > yMax) yMax = alt;
                } else {
                    yMin = alt;
                    yMax = alt;
                }
                
                // Register other points
                k++;
                context.routeProfileChartRevIdx[h] = [[k]];
                stage.sections.forEach((section, i) => {
                    const sectPoints = section.polyline.getLatLngs();

                    if (i > 0) {
                        k++;
                        context.routeProfileChartPoints.push({ x: dist, y: alt });
                        context.routeProfileIndexes.push({ stageNum: h, sectNum: i, ptNum: 0 });

                        context.routeProfileChartRevIdx[h].push([]);
                        context.routeProfileChartRevIdx[h][i].push(k);
                    }

                    for (let j = 1; j < sectPoints.length; j++) {
                        k++;
                        let delta = context.measurementUnits === 'ME' ? haversine(sectPoints[j - 1], sectPoints[j]) : haversine(sectPoints[j - 1], sectPoints[j])/1.609344;
                        dist += delta;  // Use the haversine function to add the distance between two points
                        if (sectPoints[j].alt) {    // When alt not available, the previous value is used
                            alt = context.measurementUnits === 'ME' ? sectPoints[j].alt : sectPoints[j].alt/0.3048;
                        }
                        context.routeProfileChartPoints.push({ x: dist, y: alt });
                        context.routeProfileIndexes.push({ stageNum: h, sectNum: i, ptNum: j });

                        context.routeProfileChartRevIdx[h][i].push(k);

                        if (alt < yMin) yMin = alt;
                        if (alt > yMax) yMax = alt;
                    }
                });
            });

            return [yMin, yMax];
        }*/

        function calculateRouteProfile() {
            if (stages.length === 0)
                return [null, null];

            let dist = 0;
            context.routeProfileChartPoints = [];
            context.routeProfileIndexes = [];
            context.routeProfileChartRevIdx = [];
            
            // Prepare to search min and max altitudes
            let yMin = null;
            let yMax = null;
            
            let k = -1;
            stages.forEach((stage, h) => {
                if (stage.points.length === 0) {
                    context.routeProfileChartRevIdx.push([]);
                    return;
                }

                if (h > 0) {    // Insert a null item to break the chart into several stages with a vertical dashed bar
                    k++;
                    context.routeProfileChartPoints.push({ x: null, y: null });
                    context.routeProfileIndexes.push(null);
                }

                // Register first point of stage
                k++;
                let alt = context.measurementUnits === 'ME' ? stage.points[0].marker.getLatLng().alt : stage.points[0].marker.getLatLng().alt/0.3048;
                context.routeProfileChartPoints.push({ x: dist, y: alt });
                context.routeProfileIndexes.push({ stageNum: h, sectNum: 0, ptNum: 0 });
                context.routeProfileChartRevIdx.push([[]]);
                context.routeProfileChartRevIdx[h][0].push([k]);
                
                // Find min and max altitudes
                if (yMin != null) {
                    if (alt < yMin) yMin = alt;
                    if (alt > yMax) yMax = alt;
                } else {
                    yMin = alt;
                    yMax = alt;
                }
                
                // Register other points of stage
                stage.sections.forEach((section, i) => {
                    const sectPoints = section.polyline.getLatLngs();

                    // Register first point of section (except for the first section)
                    if (i > 0) {
                        k++;
                        context.routeProfileChartPoints.push({ x: dist, y: alt });
                        context.routeProfileIndexes.push({ stageNum: h, sectNum: i, ptNum: 0 });
                        context.routeProfileChartRevIdx[h].push([[k]]);
                    }

                    for (let j = 1; j < sectPoints.length; j++) {
                        k++;
                        let delta = context.measurementUnits === 'ME' ? haversine(sectPoints[j - 1], sectPoints[j]) : haversine(sectPoints[j - 1], sectPoints[j])/1.609344;
                        dist += delta;  // Use the haversine function to add the distance between two points
                        if (sectPoints[j].alt) {    // When alt not available, the previous value is used
                            alt = context.measurementUnits === 'ME' ? sectPoints[j].alt : sectPoints[j].alt/0.3048;
                        }
                        context.routeProfileChartPoints.push({ x: dist, y: alt });
                        context.routeProfileIndexes.push({ stageNum: h, sectNum: i, ptNum: j });
                        context.routeProfileChartRevIdx[h][i].push(k);

                        if (alt < yMin) yMin = alt;
                        if (alt > yMax) yMax = alt;
                    }
                });
            });

            return [yMin, yMax];
        }

        //------------------------------
        // Create/update marker on map  
        //------------------------------
        function updateRouteProfileMapMarker(stageNum, sectNum, ptNum) {
            if (stages.length <= stageNum || stages[stageNum].sections.length <= sectNum || !stages[stageNum].sections[sectNum].polyline || stages[stageNum].sections[sectNum].polyline.getLatLngs().length <= ptNum)
                return;

            const latlng = stages[stageNum].sections[sectNum].polyline.getLatLngs()[ptNum];
            if (context.routeProfileMapMarker)
                context.routeProfileMapMarker.setLatLng(latlng);
            else
                context.routeProfileMapMarker = L.circleMarker(latlng, { pane: 'markerNEPane', radius: 3, color: 'red', fill: true, fillColor: 'red', fillOpacity: 1, interactive: false }).addTo(map);
        }
    }

    //--------------------------------------------------
    // Create/recreate control to display stage profile 
    //--------------------------------------------------
    function displayStageProfile(stage) {
        if (stage === undefined || stage === null || stage.points.length < 2 || !stage.points[0].marker.getLatLng().alt)
            return;

        let yMin = null;
        let yMax = null;
        [yMin, yMax] = calculateStageProfile(stage);
        if (typeof yMin === 'undefined' || typeof yMax === 'undefined')
            return;

        if (!context.stageProfileControl) {
            const corners = map._controlCorners;
            const container = map._controlContainer;

            corners.bottomcenter = L.DomUtil.create('div', 'leaflet-bottom leaflet-center', container);

            context.stageProfileControl = L.control({ position: 'bottomcenter' });  // Create new menu control

            context.stageProfileControl.onAdd = function(map) {      // Set content into menu control            
                // Create white box hosting the menu
                const wrapper = L.DomUtil.create('div', 'leaflet-bar unified-control');
                wrapper.style.background = 'white';
                wrapper.style.padding = '8px';
                wrapper.style.display = 'flex';
                wrapper.style.flexDirection = 'column';
                wrapper.style.gap = '8px';
                wrapper.style.minWidth = '100px';
                wrapper.style.maxWidth = '500px';
                wrapper.style.width = '100%';
                
                // Prevent map interaction
                L.DomEvent.disableClickPropagation(wrapper);

                // Find stage number
                let num = stages.indexOf(stage) + 1;  // Retrieve stage index
                if (context.editedStage != null && context.editedStage !== undefined && stages[context.editedStage].points.length === 0 && context.editedStage < num)
                    num--;
                
                // Create title
                const title = L.DomUtil.create('div', 'menu-title', wrapper);
                title.textContent = (context.language === 'EN' ? 'Stage profile: ' : 'Profil de l\'étape : ') + String(num) + '. ' + (stage.name ?? '');
                title.style.fontSize = '18px';
                title.style.fontWeight = 'bold';
                title.style.marginBottom = '4px';

                let yBottom = Math.round((yMin - (yMax - yMin) * 0.08)/5)*5;
                if (yBottom >= yMin)
                    yBottom = yMin - 5;
                if (yBottom < 0 && yMin >= 0)
                    yBottom = 0;

                let yTop = Math.round((yMax + (yMax - yMin) * 0.08)/5)*5;
                if (yTop <= yMax)
                    yTop = yMax + 5;

                const canvas = L.DomUtil.create('canvas', '', wrapper);
                canvas.id = "stageProfile";
                canvas.width = 500;
                canvas.height = 150;

                canvas.addEventListener('mouseleave', () => {
                    if (context.stageProfileMapMarker) {
                        context.stageProfileMapMarker.remove();
                        context.stageProfileMapMarker = null;
                    }
                });

                context.stageProfileChart = new Chart(canvas, {
                    type: "line",
                    data: {
                        datasets: [{
                            label: "Altitude",
                            data: context.stageProfileChartPoints,
                            backgroundColor:"rgba(0,0,255,1.0)",
                            borderColor: colors.blue.light,
                            borderWidth: 4,
                            fill: false,
                            tension: 0.4,
                            pointRadius: 0,       // hide dots
                            pointHoverRadius: 0   // hide hover dots
                        }]
                    },
                    options: {
                        scales: {
                            x: {
                                type: "linear",
                                position: "bottom",
                                ticks: {
                                    //stepSize: 0.5
                                },
                                title: {
                                    display: true,
                                    text: context.measurementUnits === 'ME' ? "km" : "mi"
                                },
                                min: 0
                            },
                            y: {
                                title: {
                                    display: false
                                },
                                min: yBottom,
                                max: yTop,
                                afterFit: function(scale) {
                                    scale.width = 60;
                                },
                                ticks: {
                                    //precision: 0,   // Prevent unneeded roundings
                                    //stepSize: 1
                                }
                            }
                        },
                        onHover: (event, elements, chart) => {
                            const {chartArea} = chart;

                            const x = event.x;
                            const y = event.y;

                            const inside =
                                x >= chartArea.left &&
                                x <= chartArea.right &&
                                y >= chartArea.top &&
                                y <= chartArea.bottom;

                            if (!inside) {
                                // Cursor is outside chart → remove marker
                                if (context.stageProfileMapMarker) {
                                    context.stageProfileMapMarker.remove();
                                    context.stageProfileMapMarker = null;
                                }
                                return;
                            }

                            if (!elements.length) {
                                if (context.stageProfileMapMarker) {
                                    context.stageProfileMapMarker.remove();   // Remove marker from Leaflet map
                                    context.stageProfileMapMarker = null;
                                }
                                return;
                            }

                            const idx = elements[0].index;
                            updateStageProfileMapMarker(stages[context.editedStage], context.stageProfileIndexes[idx].sectNum, context.stageProfileIndexes[idx].ptNum);       // Create/move marker on Leaflet map
                        },
                        interaction: {
                            mode: 'nearest',
                            intersect: false
                        },
                        elements: {
                            point: {
                                radius: 0,          // keep invisible
                                hoverRadius: 10,    // larger detection zone
                                hitRadius: 20       // ← key parameter
                            }
                        },
                        plugins: {
                            legend: {display: false},
                            tooltip: {
                                backgroundColor: 'white',
                                titleColor: '#000',
                                bodyColor: '#000',
                                borderColor: '#ccc',
                                borderWidth: 1,
                                displayColors: false,   // ← removes blue square
                                
                                callbacks: {
                                    title: function(tooltipItems) {
                                        const x = tooltipItems[0].parsed.x;   // the real distance                               
                                        const title = context.language === 'EN' ? 'Distance: ' : 'Distance : ';
                                        const unit  = context.measurementUnits === 'ME' ? ' km' : ' mi';
                                        return title + x.toFixed(3) + unit;
                                    },
                                    label: function(tooltipItem) {
                                        const y = tooltipItem.parsed.y;
                                        const label = context.language === 'EN' ? 'Altitude: ' : 'Altitude : ';
                                        const unit  = context.measurementUnits === 'ME' ? ' m' : ' ft';
                                        return label + y.toFixed(0) + unit;
                                    },
                                    afterLabel: function(tooltipItem) {
                                        const gradient = calculateGradient(tooltipItem.dataIndex, context.stageProfileChartPoints);
                                        if (gradient !== "") {
                                            let afterLabel = context.language === 'EN' ? 'Gradient: ' : 'Pente : ';
                                            afterLabel += gradient;
                                            afterLabel += context.language === 'EN' ? '%' : ' %';
                                            return afterLabel;
                                        }
                                    }
                                }
                            },
                        }
                    },
                    plugins: [
                        {
                            id: 'yLabel',
                            afterDraw(chart) {
                                const { ctx, chartArea } = chart;
                                ctx.save();
                                ctx.font = "14px sans-serif";
                                ctx.fillStyle = "#333";
                                ctx.textAlign = "center";
                                ctx.fillText(
                                    context.measurementUnits === 'ME' ? "m" : "ft",
                                    chartArea.left - 50,
                                    (chartArea.top + chartArea.bottom) / 2
                                );
                                ctx.restore();
                            }
                        },
                        {
                            id: 'hoverPoint',
                            afterDraw(chart) {
                                const active = chart.getActiveElements();
                                if (!active.length) 
                                    return;

                                const {ctx} = chart;
                                const el = active[0].element;

                                ctx.save();
                                ctx.beginPath();
                                ctx.arc(el.x, el.y, 4, 0, 2 * Math.PI);
                                ctx.fillStyle = "red";
                                ctx.fill();
                                ctx.restore();
                            }
                        }
                    ]
                });

                return wrapper;
            };

            context.stageProfileControl.addTo(map);     // Add menu control to map
        } else {
            // Find stage number
            let num = stages.indexOf(stage) + 1;  // Retrieve stage index
            if (context.editedStage != null && context.editedStage !== undefined && stages[context.editedStage].points.length === 0 && context.editedStage < num)
                num--;
                
            const title = context.stageProfileControl._container.getElementsByClassName('menu-title')[0];
            title.textContent = (context.language === 'EN' ? 'Stage profile: ' : 'Profil de l\'étape : ') + String(num) + '. ' + (stage.name ?? '');
            
            let yBottom = Math.round((yMin - (yMax - yMin) * 0.08)/5)*5;
            if (yBottom >= yMin)
                yBottom = yMin - 5;
            if (yBottom < 0 && yMin >= 0)
                    yBottom = 0;

            let yTop = Math.round((yMax + (yMax - yMin) * 0.08)/5)*5;
            if (yTop <= yMax)
                yTop = yMax + 5;

            context.stageProfileChart.data.datasets[0].data = context.stageProfileChartPoints;
            context.stageProfileChart.options.scales.y.min = yBottom;
            context.stageProfileChart.options.scales.y.max = yTop;
            context.stageProfileChart.options.scales.x.title.text = context.measurementUnits === 'ME' ? "km" : "mi";
            context.stageProfileChart.update();
        }

        //-------------------------
        // Calculate stage profile  
        //-------------------------
        function calculateStageProfile(stage) {
            let dist = 0;
            let alt = context.measurementUnits === 'ME' ? stage.points[0].marker.getLatLng().alt : stage.points[0].marker.getLatLng().alt/0.3048;
            
            // Register first chart point
            context.stageProfileChartPoints = [{ x: 0, y: alt }];
            context.stageProfileIndexes = [ { sectNum: 0, ptNum: 0 }];
            context.stageProfileChartRevIdx = [[0]];
            
            // Prepare to search min and max altitudes
            let yMin = alt;
            let yMax = alt;

            // Register other chart points
            let k = 0;
            stage.sections.forEach((section, i) => {
                const sectPoints = section.polyline.getLatLngs();

                if (i > 0 && sectPoints.length > 0) {
                    context.stageProfileChartRevIdx.push([]);
                    context.stageProfileChartRevIdx[i].push(k);
                }

                for (let j = 1; j < sectPoints.length; j++) {   // First point of section is skipped
                    k++;
                    let delta = context.measurementUnits === 'ME' ? haversine(sectPoints[j - 1], sectPoints[j]) : haversine(sectPoints[j - 1], sectPoints[j])/1.609344;
                    dist = dist + delta;  // Use the haversine function to add the distance between two points
                    if (sectPoints[j].alt) {    // When alt not available, the previous value is used
                        alt = context.measurementUnits === 'ME' ? sectPoints[j].alt : sectPoints[j].alt/0.3048;
                    }
                    context.stageProfileChartPoints.push({ x: dist, y: alt });
                    context.stageProfileIndexes.push({ sectNum: i, ptNum: j });
                    context.stageProfileChartRevIdx[i].push(k);
                    if (alt < yMin) yMin = alt;
                    if (alt > yMax) yMax = alt;
                }
            });

            return [yMin, yMax];
        }

        //------------------------------
        // Create/update marker on map  
        //------------------------------
        function updateStageProfileMapMarker(stage, sectNum, ptNum) {
            if (stage.sections.length <= sectNum || !stage.sections[sectNum].polyline || stage.sections[sectNum].polyline.getLatLngs().length <= ptNum)
                return;

            const latlng = stage.sections[sectNum].polyline.getLatLngs()[ptNum];
            if (context.stageProfileMapMarker)
                context.stageProfileMapMarker.setLatLng(latlng);
            else
                context.stageProfileMapMarker = L.circleMarker(latlng, { pane: 'markerEditPane', radius: 3, color: 'red', fill: true, fillColor: 'red', fillOpacity: 1, interactive: false }).addTo(map);
        }
    }

    //----------------------------------------------
    // Execute command that can be undone or redone 
    //----------------------------------------------
    function execute(command) {
        command.redo();
        undoStack.push(command);
        redoStack.length = 0;

        if (undoStack.length > MAX_HISTORY)
            undoStack.shift();
    }

    //-------------------
    // Export route to GPX
    //-------------------
    function exportRouteToGPX() {
        context.operationInProcess = true;
            
        const oldCursor = map.getContainer().style.cursor;
        map.getContainer().style.cursor = 'progress';

        if (context.editedStage !== null)
            disableStagePointsDragging(stages[context.editedStage]);

        // Create a new file by downloading it
        const blob = new Blob([makeGPX("GPX Route Planner export")], { type: "application/octet-stream" });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = "GPX_Route_Planner_export.gpx";    // Set filename
        a.click();
        URL.revokeObjectURL(a.href);
        console.log(context.language === 'EN' ? "Route exported as GPX file (in default download directory)" : 
            "Itinéraire exporté sous forme de fichier GPX (dans le répertoire de téléchargement par défaut)");
            
        if (context.editedStage !== null)
            enableStagePointsDragging(stages[context.editedStage]);

        map.getContainer().style.cursor = oldCursor;
            
        context.operationInProcess = false;

        displayMessage('EN' ? 'Exported to GPX file' : 'Exporté dans un fichier GPX');
        
        //----------------------
        // Generate GPX content
        //----------------------
        function makeGPX(name) {
            // Create header
            const header = `<?xml version="1.0" encoding="UTF-8"?>` +
                `\n<gpx version="1.1" creator="RoutePlanner"` +
                `\n    xmlns="http://www.topografix.com/GPX/1/1"` +
                `\n    xmlns:rp="${RP_NS}">` +
                `\n    <metadata>` +
                `\n        <name>${name}</name>` +
                `\n        <extensions>` +
                `\n            <rp:source>routeplanner</rp:source>` +
                `\n        </extensions>` +
                `\n    </metadata>`;
                    
            // Create body
            let body = ``;

            for (let intPl of interestPlaces) {
                body = body + `\n    <wpt lat="${intPl.marker.getLatLng().lat}" lon="${intPl.marker.getLatLng().lng}">`;    // Create new waypoint
                if (intPl.name && intPl.name.length > 0)
                    body = body + `\n        <name>${intPl.name}</name>`;
                if (intPl.color && intPl.color != null) {
                    // Add color as extensions
                    body = body + `\n        <extensions>`;
                    body = body + `\n            <rp:color>${intPl.color}</rp:color>`;
                    body = body + `\n        </extensions>`;
                }
                body = body + `\n    </wpt>`;   // Finish track
            }

            for (let stage of stages) {
                body = body + `\n    <trk>`;    // Create new track
                if (stage.name && stage.name.length > 0)
                    body = body + `\n        <name>${stage.name}</name>`;     // Add name
                if (stage.color != null || (stage.distance != null && stage.ascent != null && stage.descent != null)) {
                    // Add distance, ascent, descent as extensions
                    body = body + `\n        <extensions>`;
                    if (stage.color != null)
                        body = body + `\n            <rp:color>${stage.color}</rp:color>`;
                    if (stage.distance != null)
                        body = body + `\n            <rp:distance>${stage.distance.toFixed(3)}</rp:distance>`;
                    if (stage.ascent != null)
                        body = body + `\n            <rp:ascent>${stage.ascent.toFixed(3)}</rp:ascent>`;
                    if (stage.descent != null)
                        body = body + `\n            <rp:descent>${-stage.descent.toFixed(3)}</rp:descent>`;
                    body = body + `\n        </extensions>`;
                }

                body = body + `\n        <trkseg>`;     // Create new track section          
                for (let i = 0; i < stage.points.length; i++) {
                    if (stage.points[i] && stage.points[i].marker) {
                        const point = stage.points[i];
                        body = body + `\n            <trkpt lat="${point.marker.getLatLng().lat}" lon="${point.marker.getLatLng().lng}">`;  // Add track point with coordinates
                        if (point.marker.getLatLng().alt)
                            body = body + `\n                <ele>${point.marker.getLatLng().alt}</ele>`;   // Add track point altitude4
                        if (i > 0) {
                            if (stage.sections[i - 1] || stage.sections[i - 1].segmentDists[segmentDists.length - 1] || stage.sections[i - 1].sectionDist || stage.sections[i - 1].routerProfile) {
                                body = body + `\n                <extensions>`;
                                if (stage.sections[i - 1].segmentDists[stage.sections[i - 1].segmentDists.length - 1])
                                    body = body + `\n                    <rp:segmentDist>${stage.sections[i - 1].segmentDists[stage.sections[i - 1].segmentDists.length - 1]}</rp:segmentDist>`;   // Add segment distance
                                if (stage.sections[i - 1].sectionDist)
                                    body = body + `\n                    <rp:sectionDist>${stage.sections[i - 1].sectionDist}</rp:sectionDist>`;   // Add segment distance
                                if (stage.sections[i - 1].routerProfile)
                                    body = body + `\n                    <rp:routerProfile>${stage.sections[i - 1].routerProfile}</rp:routerProfile>`;   // Add segment distance
                                body = body + `\n                </extensions>`;
                            }
                        }
                        body = body + `\n            </trkpt>`;
                    }
                    if (stage.sections[i] && stage.sections[i].polyline && stage.sections[i].polyline.getLatLngs().length > 2) {  // If next section was calculated using BRouter
                        const latlngs = stage.sections[i].polyline.getLatLngs();
                        let segDists = null;
                        if (stage.sections[i] && stage.sections[i].segmentDists)
                            segDists = stage.sections[i].segmentDists;
                        for (let j = 1; j < latlngs.length - 1; j++) {  // First point is skipped because already added
                            body = body + `\n            <trkpt lat="${latlngs[j].lat}" lon="${latlngs[j].lng}">`;  // Add track point with coordinates
                            if (latlngs[j].alt)
                                body = body + `\n                <ele>${latlngs[j].alt}</ele>`;     // Add track point altitude
                            // Add source as extension
                            body = body + `\n                <extensions>`;
                            body = body + `\n                    <rp:source>router</rp:source>`;
                            if (segDists && segDists[j - 1])
                                body = body + `\n                    <rp:segmentDist>${segDists[j - 1]}</rp:segmentDist>`;   // Add segment distance
                            body = body + `\n                </extensions>`;
                            body = body + `\n            </trkpt>`;
                        }
                    }
                }
                body = body + `\n        </trkseg>`;    // FInish track section
                body = body + `\n    </trk>`;   // Finish track
            }

            const footer = `\n</gpx>`;  // Create footer

            return header + body + footer;  // Merger header, body and footer
        }
    }

    //--------------------------------------
    // Generate setings side panel contents
    //--------------------------------------
    function generateSidePanelContents() {
        sidePanel.innerHTML = `
            <h2>${context.language === 'EN' ? "Settings" : "Préférences" }</h2>
            <h3>${context.language === 'EN' ? "Language" : "Langue" }</h3>
            <div>
            <input type="radio" id="english" name="language" value="EN" ${context.language === 'EN' ? "checked" : "" } />
            <label for="english">
                <img src="https://flagcdn.com/gb.svg" width="24" height="18" />
                <img src="https://flagcdn.com/us.svg" width="24" height="18" />
            </label>                  
            <input type="radio" id="french" name="language" value="FR" ${context.language === 'FR' ? "checked" : "" }/>
            <label for="french">
                <img src="https://flagcdn.com/fr.svg" width="24" height="18" />
            </label>
            </div>
            <h3>${context.language === 'EN' ? "Measurement units" : "Unités de mesure" }</h3>
            <div>
            <input type="radio" id="metric" name="units" value="EN" ${context.measurementUnits === 'ME' ? "checked" : "" } />
            <label for="metric">${context.language === 'EN' ? "Metric" : "Métriques" }</label>                  
            <input type="radio" id="imperial" name="units" value="FR" ${context.measurementUnits === 'IM' ? "checked" : "" }/>
            <label for="imperial">${context.language === 'EN' ? "Imperial" : "Impériales" }</label>
            </div>
            <h3>${context.language === 'EN' ? "Information and tools displayed" : "Informations et outils affichés" }</h3>
            <div>
            <input type="checkbox" id="menu" name="menu" value="menu" ${context.menuDisplayed ? "checked" : "" } />
            <label for="menu">${context.language === 'EN' ? "Main menu" : "Menu principal" }</label>
            <br/>                 
            <input type="checkbox" id="geolocation" name="geolocation" value="geolocation" ${context.geolocationDisplayed ? "checked" : "" } />
            <label for="geolocation">${context.language === 'EN' ? "Geolocation" : "Géolocalisation" }</label>                  
            <br/>                 
            <input type="checkbox" id="locationFinder" name="locationFinder" value="locationFinder" ${context.locationFinderDisplayed ? "checked" : "" } />
            <label for="locationFinder">${context.language === 'EN' ? "Location finder" : "Recherche de lieux" }</label>                  
            <br/>                 
            <input type="checkbox" id="stageNRouteData" name="stageNRouteData" value="stageNRouteData" ${context.stageNRouteDataDisplayed ? "checked" : "" } />
            <label for="stageNRouteData">${context.language === 'EN' ? "Stage/route/place data" : "Données d'étapes/d'itinéraire/de lieux" }</label>                  
            <br/>                 
            <input type="checkbox" id="stageNRouteProfile" name="stageNRouteProfile" value="stageNRouteProfile" ${context.stageNRouteProfileDisplayed ? "checked" : "" } />
            <label for="stageNRouteProfile">${context.language === 'EN' ? "Stage and route profile" : "Profil d'étape et d'itinéraire" }</label>                  
            </div>
            <h3>${context.language === 'EN' ? "Miscellaneous" : "Divers" }</h3>
            <div>                
            <input type="checkbox" id="smallerIcons" name="smallerIcons" value="smallerIcons" ${context.smallerIcons ? "checked" : "" } />
            <label for="smallerIcons">${context.language === 'EN' ? "Use smaller icons" : "Utiliser des icones de taille réduite" }</label>
            </div>
            <div>                
            <input type="checkbox" id="hideNonEdited" name="hideNonEdited" value="hideNonEdited" ${context.hideNonEdited ? "checked" : "" } />
            <label for="hideNonEdited">${context.language === 'EN' ? "While a stage is being edited, hide the others" : "Quand une étape est en cours d'édition, masker les autres" }</label>
            </div>
            <br/>
            <div style="display: grid; grid-template-columns: auto auto; row-gap: 6px; column-gap: 12px; align-items: center; ">
            <label for="stageColor">${context.language === 'EN' ? "Stage default color:" : "Couleur par déf. des étapes :" }</label>
            <select name="stageColor" id="stageColor">
                <option value="blue" ${context.stageDefaultColor === 'blue' ? "selected" : "" }>${context.language === 'EN' ? "Blue" : "Bleu" }</option>
                <option value="green" ${context.stageDefaultColor === 'green' ? "selected" : "" }>${context.language === 'EN' ? "Green" : "Vert" }</option>
                <option value="red" ${context.stageDefaultColor === 'red' ? "selected" : "" }>${context.language === 'EN' ? "Red" : "Rouge" }</option>
                <option value="purple" ${context.stageDefaultColor === 'purple' ? "selected" : "" }>${context.language === 'EN' ? "Purple" : "Violet" }</option>
                <option value="brown" ${context.stageDefaultColor === 'brown' ? "selected" : "" }>${context.language === 'EN' ? "Brown" : "Marron" }</option>
                <option value="pink" ${context.stageDefaultColor === 'pink' ? "selected" : "" }>${context.language === 'EN' ? "Pink" : "Rose" }</option>
                <option value="grey" ${context.stageDefaultColor === 'grey' ? "selected" : "" }>${context.language === 'EN' ? "Grey" : "Gris" }</option>
            </select>
            </div>
            <div>                
            <input type="checkbox" id="forceColorAtImport" name="forceColorAtImport" value="forceColorAtImport" ${context.forceColorAtImport ? "checked" : "" } />
            <label for="forceColorAtImport">${context.language === 'EN' ? "Enforce the default color at import" : "Imposer la couleur par défaut à l'import" }</label>                  
            </div>
            <br/>
            <div style="display: grid; grid-template-columns: auto auto; row-gap: 6px; column-gap: 12px; align-items: center; ">
            <label for="intPtColor">${context.language === 'EN' ? "Interest place default color:" : "Couleur par déf. des points d'intérêt :" }</label>
            <select name="intPlColor" id="intPlColor">
                <option value="green" ${context.intPlDefaultColor === 'green' ? "selected" : "" }>${context.language === 'EN' ? "Green" : "Vert" }</option>
                <option value="blue" ${context.intPlDefaultColor === 'blue' ? "selected" : "" }>${context.language === 'EN' ? "Blue" : "Bleu" }</option>
                <option value="red" ${context.intPlDefaultColor === 'red' ? "selected" : "" }>${context.language === 'EN' ? "Red" : "Rouge" }</option>
                <option value="purple" ${context.intPlDefaultColor === 'purple' ? "selected" : "" }>${context.language === 'EN' ? "Purple" : "Violet" }</option>
                <option value="brown" ${context.intPlDefaultColor === 'brown' ? "selected" : "" }>${context.language === 'EN' ? "Brown" : "Marron" }</option>
                <option value="pink" ${context.intPlDefaultColor === 'pink' ? "selected" : "" }>${context.language === 'EN' ? "Pink" : "Rose" }</option>
                <option value="grey" ${context.intPlDefaultColor === 'grey' ? "selected" : "" }>${context.language === 'EN' ? "Grey" : "Gris" }</option>
            </select>
            </div>
        `;

        document.getElementById("english").addEventListener("click", () => changeLanguage('EN'));
        document.getElementById("french").addEventListener("click", () => changeLanguage('FR'));
        document.getElementById("metric").addEventListener("click", () => changeMeasurementUnits('ME'));
        document.getElementById("imperial").addEventListener("click", () => changeMeasurementUnits('IM'));
        document.getElementById("menu").addEventListener("click", (e) => changeMenu(e.target.checked));
        document.getElementById("geolocation").addEventListener("click", (e) => changeGeolocation(e.target.checked));
        document.getElementById("locationFinder").addEventListener("click", (e) => changeLocationFinder(e.target.checked));
        document.getElementById("stageNRouteData").addEventListener("click", (e) => changeStageNRouteData(e.target.checked));
        document.getElementById("stageNRouteProfile").addEventListener("click", (e) => changeStageNRouteProfile(e.target.checked));
        document.getElementById("stageColor").addEventListener("change", (e) => changeStageDefaultColor(e.target.value));
        document.getElementById("intPlColor").addEventListener("change", (e) => changeIntPlDefaultColor(e.target.value));
        document.getElementById("forceColorAtImport").addEventListener("click", (e) => changeForceColorAtImport(e.target.checked));
        document.getElementById("smallerIcons").addEventListener("click", (e) => changeUseSmallerIcons(e.target.checked));
        document.getElementById("hideNonEdited").addEventListener("click", (e) => changeHideNonEditedStages(e.target.checked));

        //-------------------------------------------------------------
        // Change language when requested from the settings side panel
        //-------------------------------------------------------------
        function changeLanguage(lang) {
            if (lang === 'EN') {
                context.language = 'EN';

                setCookie("Language", 'EN', 60);
            
                document.getElementById("page_title").innerHTML = 'GPX Route Planner';
        
                document.getElementById("author").innerHTML = 'Developed by Patrick Marie<br>(patricklmarie@gmail.com)';
            } else {
                context.language = 'FR';

                setCookie("Language", 'FR', 60);
            
                document.getElementById("page_title").innerHTML = 'Planificateur d\'itinéraires GPX';

                document.getElementById("author").innerHTML = 'Développé par Patrick Marie<br>(patricklmarie@gmail.com)';
            }

            if (context.menuDisplayed) {
                if (context.editedStage !== null) 
                    setMenu4EdtStg();
                else if (context.editedIntPl !== null) 
                    setMenu4EdtIntPl();
                else 
                    setMenu4NonEdt();
            }

            if (context.geolocationDisplayed)
                setGeolocationControl();

            if (context.locationFinderDisplayed)
                setLocationFinderControl();

            if (context.stageNRouteDataDisplayed) {
                for (let i = 0; i < stages.length; i++) {
                    if (context.editedStage === i)
                        updateStageDataNProfile(stages[i], true);
                    else
                        updateStageDataNProfile(stages[i], false);
                }

                displayGlobalInfo();
            }

            if (context.stageNRouteProfileDisplayed) {
                if (context.editedStage !== null)
                    displayStageProfile();
                else if (context.editedIntPl == null)
                    displayRouteProfile();
            }

            generateSidePanelContents();
        }

        //----------------------------------------------------------------------
        // Change measurement units when requested from the settings side panel
        //----------------------------------------------------------------------
        function changeMeasurementUnits(measurementUnits) {
            if (measurementUnits === 'ME') {
                context.measurementUnits = 'ME';

                setCookie("MeasurementUnits", 'ME', 60);
            } else {
                context.measurementUnits = 'IM';

                setCookie("MeasurementUnits", 'IM', 60);
            }

            if (context.stageNRouteDataDisplayed) {
                for (let i = 0; i < stages.length; i++) {
                    if (context.editedStage === i)
                        updateStageDataNProfile(stages[i], true);
                    else
                        updateStageDataNProfile(stages[i], false);
                }

                displayGlobalInfo();
            }

            if (context.stageNRouteProfileDisplayed) {
                if (context.editedStage !== null) {
                    displayStageProfile();
                } else {
                    displayRouteProfile();
                }
            }

            generateSidePanelContents();
        }

        //------------------------------------------------------------------------
        // Display or hide main control as requested from the settings side panel
        //------------------------------------------------------------------------
        function changeMenu(checked) {
            if (checked) {
                context.menuDisplayed = true;

                setCookie("MainMenuDisplayed", '1', 60);

                if (context.editedStage !== null) 
                    setMenu4EdtStg();
                else if (context.editedIntPl !== null) 
                    setMenu4EdtIntPl();
                else 
                    setMenu4NonEdt();
            } else {
                context.menuDisplayed = false;

                setCookie("MainMenuDisplayed", '0', 60);

                if (context.menuControl) 
                    context.menuControl.remove();      // Remove menu control
            }
        }

        //-------------------------------------------------------------------------------
        // Display or hide geolocation control as requested from the settings side panel
        //-------------------------------------------------------------------------------
        function changeGeolocation(checked) {
            if (checked) {
                context.geolocationDisplayed = true;

                setCookie("GeolocationDisplayed", '1', 60)

                setGeolocationControl();
            } else {
                context.geolocationDisplayed = false;

                setCookie("GeolocationDisplayed", '0', 60)

                if (context.geolocControl) context.geolocControl.remove();  // Remove geolocalizer control
            }
        }

        //-----------------------------------------------------------------------------------
        // Display or hide location finder control as requested from the settings side panel
        //-----------------------------------------------------------------------------------
        function changeLocationFinder(checked) {
            if (checked) {
                context.locationFinderDisplayed = true;

                setCookie("LocationFinderDisplayed", '1', 60);
                
                setLocationFinderControl();
            } else {
                context.locationFinderDisplayed = false;

                setCookie("LocationFinderDisplayed", '0', 60);
                
                if (context.locFinderControl) context.locFinderControl.remove();  // Remove location finder control
            }
        }

        //--------------------------------------------------------------------------------
        // Display or hide stage and route data as requested from the settings side panel
        //--------------------------------------------------------------------------------
        function changeStageNRouteData(checked) {
            if (checked) {
                context.stageNRouteDataDisplayed = true;

                setCookie("StageAndRouteDataDisplayed", '1', 60);

                for (let i = 0; i < stages.length; i++) {
                    if (context.editedStage === i)
                        updateStageDataNProfile(stages[i], true);
                    else
                        updateStageDataNProfile(stages[i], false);
                }

                for (let i = 0; i < interestPlaces.length; i++) {
                    if (context.editedIntPl === i)
                        updateIntPlData(interestPlaces[i], true);
                    else
                        updateIntPlData(interestPlaces[i], false);
                }

                displayGlobalInfo();
            } else {
                context.stageNRouteDataDisplayed = false;

                setCookie("StageAndRouteDataDisplayed", '0', 60);

                for (let i = 0; i < stages.length; i++) {
                    if (stages[i].infoPop)
                        stages[i].infoPop.remove();
                }

                for (let i = 0; i < interestPlaces.length; i++) {
                    if (interestPlaces[i].infoPop)
                        interestPlaces[i].infoPop.remove();
                }

                if (context.globalInfoControl)
                    context.globalInfoControl.remove();
            }
        }

        //----------------------------------------------------------------------------------
        // Display or hide stage or route profile as requested from the settings side panel
        //----------------------------------------------------------------------------------
        function changeStageNRouteProfile(checked) {
            if (checked) {
                context.stageNRouteProfileDisplayed = true;

                setCookie("StageAndRouteProfileDisplayed", '1', 60);

                if (context.editedStage != null) {
                    displayStageProfile(stages[context.editedStage]);
                } else {
                    displayRouteProfile();
                }
            } else {
                context.stageNRouteProfileDisplayed = false;
                
                setCookie("StageAndRouteProfileDisplayed", '0', 60);

                if (context.editedStage != null) {
                    removeStageMapNChartMarkers();

                    removeStageProfileControl();
                } else {
                    removeRouteMapNChartMarkers();

                    removeRouteProfileControl();
                }
            }
        }

        //-----------------------------
        // Change stages default color
        //-----------------------------
        function changeStageDefaultColor(color) {
            context.stageDefaultColor = color;

            setCookie("StageDefaultColor", color, 60);

            if (context.editedStage !== null) { // Change color of edited stage
                const stage = stages[context.editedStage];

                stage.color = color;

                stage.sections.forEach(section => {
                    section.polyline.setStyle({ color: colors[color].light })
                });

                stage.points.forEach((point, i) => {
                    if (i > 0 && i < stage.points.length - 1) {
                        point.marker.setIcon(getCircleIcon(color, 'light'));
                    } else if (context.smallerIcons) {
                        if (stage.points.length === 1)
                            point.marker.setIcon(getStageStartEndIcon(null, color, 'light'));
                        else if (i === 0)
                            point.marker.setIcon(getStageStartIcon(null, color, 'light'));
                        else if (i === stage.points.length - 1)
                            point.marker.setIcon(getStageEndIcon(null, color, 'light'));
                    }
                });
            }
        }

        //--------------------------------------
        // Change interest points default color
        //--------------------------------------
        function changeIntPlDefaultColor(color) {
            context.intPlDefaultColor = color;

            setCookie("InterestPlaceDefaultColor", color, 60);

            if (context.editedIntPl !== null) { // Change color of icon of currently edited interest place
                interestPlaces[context.editedIntPl].color = color;

                if (interestPlaces[context.editedIntPl].marker)
                    interestPlaces[context.editedIntPl].marker.setIcon(getInterestPlaceIcon(color, "light"));
            }
        }

        //---------------------------------------------------------
        // Force default color for stages when importting GPX file
        //---------------------------------------------------------
        function changeForceColorAtImport(checked) {
            if (checked) {
                context.forceColorAtImport = true;

                setCookie("ForceColorAtImport", '1', 60);
            } else {
                context.forceColorAtImport = false;

                setCookie("ForceColorAtImport", '0', 60);
            }
        }

        //-------------------
        // Use smaller icons
        //-------------------
        function changeUseSmallerIcons(checked) {
            if (checked) {
                context.smallerIcons = true;

                setCookie("UseSmallerIcons", '1', 60);
            } else {
                context.smallerIcons = false;

                setCookie("UseSmallerIcons", '0', 60);
            }

            stages.forEach((stage, i) => {
                let shade = 'deep';
                if (i === context.editedStage)
                    shade = 'light';

                if (stage.points.length === 1)
                    stage.points[0].marker.setIcon(getStageStartEndIcon('purple', stage.color, shade));
                else if (stage.points.length > 1) {
                    stage.points[0].marker.setIcon(getStageStartIcon('green', stage.color, shade));

                    stage.points[stage.points.length - 1].marker.setIcon(getStageEndIcon('red', stage.color, shade));
                }
            });

            interestPlaces.forEach((intPl, i) => {
                let shade = 'deep';
                if (i === context.editedIntPl)
                    shade = 'light';

                if (intPl.marker !== null)
                    intPl.marker.setIcon(getInterestPlaceIcon(intPl.color, shade));
            });
        }

        //-------------------------------
        // Change hide non edited stages
        //-------------------------------
        function changeHideNonEditedStages(checked) {
            if (checked) {
                context.hideNonEdited = true;

                setCookie("HideNonEditedStages", '1', 60);

                if (context.editedStage != null) {
                    stages.forEach((stage, i) => {
                        if (i !== context.editedStage) {
                            stage.sections.forEach((section) => {
                                section.polyline.remove();
                            });
                            stage.points.forEach((point) => {
                                point.marker.remove();
                            });
                            if (context.stageNRouteDataDisplayed && stage.infoPop)
                                stage.infoPop.remove();
                        }
                    });
                }
            } else {
                context.hideNonEdited = false;

                setCookie("HideNonEditedStages", '0', 60);

                if (context.editedStage != null) {
                    stages.forEach((stage, i) => {
                        if (i !== context.editedStage) {
                            stage.sections.forEach((section) => {
                                section.polyline.addTo(map);
                            });
                            stage.points.forEach((point) => {
                                point.marker.addTo(map);
                            });
                            if (context.stageNRouteDataDisplayed && stage.infoPop)
                                stage.infoPop.addTo(map);
                        }
                    });
                }
            }
        }
    }

    //--------------------------
    // Load route from GXP file
    //--------------------------
    function importRouteFromGPX() {
        context.operationInProcess = true;

        if (context.editedStage !== null)
            disableStagePointsDragging(stages[context.editedStage]);

        // Create wrapper division
        const wrapper = document.createElement('div');
        wrapper.id = 'gpx-file-wrapper';
        wrapper.style.border = '1px solid #ccc';
        wrapper.style.padding = '8px';
        wrapper.style.marginTop = '8px';

        // Create label
        const label = document.createElement('span');
        label.textContent = context.language === 'EN' ? 'Choose file to be loaded: ' : 'Choisissez le fichier à importer : ';
        wrapper.appendChild(label);

        // Create file input
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.gpx'; // adapt as you like
        wrapper.appendChild(input);

        // Add a small status span
        const status = document.createElement('span');
        status.style.marginLeft = '8px';
        wrapper.appendChild(status);

        // Escape key handler just for this wrapper
        function escKeyHandler(e) {
            if ((e.key || '').toLowerCase() === 'escape') {
                L.DomEvent.stopPropagation(e);  // Do not propagate event to map and document
                
                // Remove handlers and wrapper
                document.removeEventListener('keydown', escKeyHandler);
                input.removeEventListener('change', changeHandler);     // Remove event handler
                cancelButton.removeEventListener('click', cancelHandler);                // Remove wrapper from DOM
                wrapper.remove();

                if (context.editedStage !== null)
                    enableStagePointsDragging(stages[context.editedStage]);

                context.operationInProcess = false;
            }
        }
        document.addEventListener('keydown', escKeyHandler);        // When a file is chosen, read it then remove the wrapper div
        
        // Handler triggered when a file has been selected
        async function changeHandler(e) {
            const file = e.target.files[0];
            if (!file) 
                return;

            const oldCursor = map.getContainer().style.cursor;

            try {
                map.getContainer().style.cursor = 'progress';
        
                status.textContent = context.language === 'EN' ? 'Reading...' : 'Lecture en cours...';
                const text = await file.text();  // Read file content

                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(text, "application/xml"); // XML parse file content

                // Basic error check
                const parserError = xmlDoc.querySelector("parsererror");
                if (parserError) {
                    console.error(context.language === 'EN' ? "Error parsing GPX:" : "Erreur de parsing du fichier GPX : ", parserError.textContent);
                    status.textContent = context.language === 'EN' ? 'Error parsing GPX file' : 'Erreur de parsing du fichier GPX';
                    displayError(context.language === 'EN' ? 'Failed to extract data from GPX file' : 'Echec de l\'extraction de données du fichier GPX');
    
                    map.getContainer().style.cursor = oldCursor;

                    return;
                }

                // Get file source
                let rpMade = false;
                const metadata = Array.from(xmlDoc.querySelectorAll("metadata"));
                if (metadata.length > 0) {
                    const source = metadata[0].getElementsByTagNameNS(RP_NS, "source");
                    if (source[0] && source[0].textContent === 'routeplanner')
                        rpMade = true;
                }

                // Import waypoints
                const interestPlaces2 = [];
                const wpts = Array.from(xmlDoc.querySelectorAll("wpt"));    // Retrieve waypoints
                wpts.forEach(wpt => {
                    // Register waypoint as interest place
                    const intPl2 = {
                        name: null,
                        color: null,
                        marker: null,
                        infoPop: null,
                        latlng: null
                    };
                    interestPlaces2.push(intPl2);
                
                    // Retrieve waypoint name and set it as interest place name
                    const names = wpt.getElementsByTagName("name");
                    if (names.length > 0 && names[0].textContent.length > 0)
                        intPl2.name = names[0].textContent;
                    // Retrieve waypoint color and set it as interest place name
                    intPl2.color = context.intPlDefaultColor;
                    if (rpMade) {
                        const colors2 = wpt.getElementsByTagNameNS(RP_NS, "color");
                        if (colors2.length > 0 && colors2[0].textContent.length > 0)
                            intPl2.color = colors2[0].textContent;
                    }
                    // Retrieve latitude and longitude of wpt/interest place
                    intPl2.latlng = {
                        lat: parseFloat(wpt.getAttribute("lat")),
                        lng: parseFloat(wpt.getAttribute("lon")),
                    }                
                });

                // Import routes
                const stages2 = [];
                const rtes = Array.from(xmlDoc.querySelectorAll("rte"));    // Retrieve tracks
                rtes.forEach(rte => {
                    // Register track as stage
                    const stage2 = {
                        name: null,
                        color: null,
                        sections: [],
                        distance: null,
                        points: [],
                        ascent: null,
                        descent: null,
                        infoPop: null
                    };
                
                    // Retrieve track name and set it as stage name
                    const names = rte.getElementsByTagName("name");
                    if (names.length > 0 && names[0].textContent.length > 0)
                        stage2.name = names[0].textContent;
                    // Set waypoint color and set it as interest place name
                    stage2.color = context.stageDefaultColor;
                    // Set stage distance
                    stage2.distance = null;
                    // Set stage ascent
                    stage2.ascent = null;
                    // Set stage descent
                    stage2.descent = null;
                
                    let polypoints = [];
                    const rtepts =  Array.from(rte.querySelectorAll("rtept"));
                    rtepts.forEach((rtept, k) => {
                        let latlng = null;
                        const eles = Array.from(rtept.getElementsByTagName("ele"));
                        if (eles.length > 0)
                            latlng = {
                                lat: parseFloat(rtept.getAttribute("lat")),
                                lng: parseFloat(rtept.getAttribute("lon")),
                                alt: parseFloat(eles[0].textContent)
                            }
                        else
                            latlng = {
                                lat: parseFloat(rtept.getAttribute("lat")),
                                lng: parseFloat(rtept.getAttribute("lon"))
                            }
                        if (stage2.points.length === 0) {
                            // Register first point of the section and create marker on the map
                            stage2.points.push({ latlng: latlng });
                            polypoints.push(latlng);
                        } else if (k % 100 !== 0) {     // A section will not hold more than 100 points
                            polypoints.push(latlng);
                        } else {        // Register end of section        
                            stage2.points.push({ latlng: latlng })
                            polypoints.push(latlng);
                            stage2.sections.push({ latlngs: polypoints, routerProfile: context.routerProfile })
                            polypoints = [latlng];
                        }
                    });
                    // If the last point of the last track was a point calculated by BRouter, the last section has not been imported. Import it properly now.
                    if (polypoints.length > 1) {
                        stage2.points.push({ latlng: polypoints[polypoints.length - 1] });
                        
                        stage2.sections.push({ latlngs: polypoints, routerProfile: context.routerProfile });
                    }

                    if (stage2.points.length > 0)
                        stages2.push(stage2);
                });
                
                // Import tracks
                const trks = Array.from(xmlDoc.querySelectorAll("trk"));    // Retrieve tracks
                trks.forEach(trk => {
                    // Register track as stage
                    const stage2 = {
                        name: null,
                        color: null,
                        sections: [],
                        distance: null,
                        points: [],
                        ascent: null,
                        descent: null,
                        infoPop: null
                    };
                
                    // Retrieve track name and set it as stage name
                    const names = trk.getElementsByTagName("name");
                    if (names.length > 0 && names[0].textContent.length > 0)
                        stage2.name = names[0].textContent;
                    // Retrieve waypoint color and set it as interest place name
                    stage2.color = context.stageDefaultColor;
                    if (rpMade) {
                        const colors2 = trk.getElementsByTagNameNS(RP_NS, "color");
                        if (colors2.length > 0 && colors2[0].textContent.length > 0 && !context.forceColorAtImport)
                            stage2.color = colors2[0].textContent;
                    }
                    // Retrieve track distance and set it as stage distance
                    if (rpMade) {
                        const distances = trk.getElementsByTagNameNS(RP_NS, "distance");
                        if (distances.length > 0)
                            stage2.distance = parseFloat(distances[0].textContent);
                    }
                    // Retrieve track ascent and set it as stage ascent
                    if (rpMade) {
                        const ascents = trk.getElementsByTagNameNS(RP_NS, "ascent");
                        if (ascents.length > 0)
                            stage2.ascent = parseFloat(ascents[0].textContent);
                    }
                    // Retrieve track descent and set it as stage descent
                    if (rpMade) {
                        const descents = trk.getElementsByTagNameNS(RP_NS, "descent");
                        if (descents.length > 0)
                            stage2.descent = -parseFloat(descents[0].textContent);
                    }

                    let stageDist = 0;
                    let polypoints = [];
                    const trksegs = Array.from(trk.querySelectorAll("trkseg"));     // Retrieve track sections
                    trksegs.forEach((trkseg, j) => {
                        let segmentDists = [];
                        const trkpts =  Array.from(trkseg.querySelectorAll("trkpt"));
                        trkpts.forEach((trkpt, k) => {
                            let latlng = null;
                            const eles = Array.from(trkpt.getElementsByTagName("ele"));
                            if (eles.length > 0)
                                latlng = {
                                    lat: parseFloat(trkpt.getAttribute("lat")),
                                    lng: parseFloat(trkpt.getAttribute("lon")),
                                    alt: parseFloat(eles[0].textContent)
                                }
                            else
                                latlng = {
                                    lat: parseFloat(trkpt.getAttribute("lat")),
                                    lng: parseFloat(trkpt.getAttribute("lon"))
                                }

                            if (rpMade) {    // GPX file created by GPX Route Planner
                                if (stage2.points.length === 0) {
                                    // Register first point of the section and create marker on the map
                                    stage2.points.push({ latlng: latlng });
                                    polypoints.push(latlng);
                                } else if (isRouterPoint(trkpt)) { // Register intermediate point calculated by BRouter
                                    polypoints.push(latlng);

                                    // Retrieve segment distance
                                    const segDist = trk.getElementsByTagNameNS(RP_NS, "segmentDist");
                                    if (segDist.length > 0)
                                        segmentDists.push(segDist);
                                    else
                                        segmentDists.push(0);
                                } else {    // Register end of section point and create marker and polyline on the map
                                    stage2.points.push({ latlng: latlng });
                                    polypoints.push(latlng);

                                    // Retrieve segment distances
                                    const segDist = trk.getElementsByTagNameNS(RP_NS, "segmentDist");
                                    if (segDist.length > 0)
                                        segmentDists.push(segDist);
                                    else
                                        segmentDists.push(0);
                                    
                                    // Retrieve section distance
                                    let sectionDist = trk.getElementsByTagNameNS(RP_NS, "sectionDist");
                                    if (sectionDist.length === 0)
                                        sectionDist = null;
                                    
                                    // Retrieve routerProfile
                                    let routerProfile = trk.getElementsByTagNameNS(RP_NS, "routerProfile");
                                    if (routerProfile.length > 0)
                                        routerProfile = context.routerProfile;     // Default profile
                                    
                                    stage2.sections.push({ latlngs: polypoints, segmentDists: segmentDists, sectionDist: sectionDist, routerProfile: routerProfile });

                                    polypoints = [latlng];
                                    segmentDists = [];
                                }
                            } else {  // GPX file not created by GPX Route Planner
                                if (stage2.points.length === 0) {
                                    // Register first point of the section and create marker on the map
                                    stage2.points.push({ latlng: latlng });
                                    polypoints.push(latlng);
                                } else if (k % 100 !== 0) { // Register intermediate point calculated by BRouter
                                    polypoints.push(latlng);
                                } else { // Create section break after 100 points
                                    stage2.points.push({ latlng: latlng });
                                    polypoints.push(latlng);

                                    let segmentDists = null;
                                    let sectionDist = null;
                                    [ segmentDists, sectionDist ] = calculateDistances(polypoints);

                                    stage2.sections.push({ latlngs: polypoints, segmentDists: segmentDists, sectionDist: sectionDist, routerProfile: context.routerProfile });

                                    stage2.distance += sectionDist;

                                    polypoints = [latlng];
                                }
                            }
                        });
                    });
                    
                    // If GPX file was not created by GPS Router Planner and some points and sections have not been registered yet, register them now
                    if (!rpMade && polypoints.length > 1) {
                        stage2.points.push({ latlng: polypoints[polypoints.length - 1] });
            
                        let segmentDists = null;
                        let sectionDist = null;
                        [ segmentDists, sectionDist ] = calculateDistances(polypoints);

                        stage2.sections.push({ latlngs: polypoints, segmentDists: segmentDists, sectionDist: sectionDist, routerProfile: context.routerProfile });

                        stage2.distance += sectionDist;
                    }

                    if (stage2.points.length > 0)       // Register stage
                        stages2.push(stage2);
                });

                const beforeState = null;
                const afterState = { importedInterestPlaces: interestPlaces2, importedStages: stages2 };
                execute(new ImportRoute(beforeState, afterState));        
                    
                console.log((context.language === 'EN' ? "Route imported from GPX file '" : "Itinéraire importé du fichier GPX '") + file.name + "'");
                
                // Remove handlers and wrapper
                input.removeEventListener('change', changeHandler);
                cancelButton.removeEventListener('click', cancelHandler);                
                document.removeEventListener('keydown', escKeyHandler);
                wrapper.remove();

                if (!context.hideNonEdited)
                    focusOnRoute();

                if (context.editedStage !== null)
                    enableStagePointsDragging(stages[context.editedStage]);

                map.getContainer().style.cursor = oldCursor;

                context.operationInProcess = false;   // Stop blocking the other operations
                
                displayMessage('EN' ? 'GPX file imported' : 'Fichier GPX importé');
            } catch (err) {     // Error handler
                console.error(context.language === 'EN' ? 'Error reading file:' : 'Erreur de lecture du fichier : ', err);
                status.textContent = context.language === 'EN' ? 'Error reading file' : 'Erreur de lecture du fichier';
                displayError('EN' ? 'Failed to import GPX file' : 'Echec de l\'importation du fichier GPX');

                if (context.editedStage !== null)
                    enableStagePointsDragging(stages[context.editedStage]);

                map.getContainer().style.cursor = oldCursor;

                context.operationInProcess = false;   // Stop blocking the other operations
            }
        }
        input.addEventListener('change', changeHandler);       // Add event handler to file input

        // Create cancel button
        const cancelButton = document.createElement('button');
        cancelButton.textContent = context.language === 'EN' ? 'Cancel' : 'Annuler';
        cancelButton.style.marginLeft = '8px';
        wrapper.appendChild(cancelButton);

        // Cancel handler
        function cancelHandler() {
            // Close the small UI:
            input.removeEventListener('change', changeHandler);     // Remove event handler
            cancelButton.removeEventListener('click', cancelHandler);
            document.removeEventListener('keydown', escKeyHandler);
            wrapper.remove();
            
            if (context.editedStage !== null)
                enableStagePointsDragging(stages[context.editedStage]);

            context.operationInProcess = false;   // Stop blocking the other operations
        }
        cancelButton.addEventListener('click', cancelHandler);

        // Finally, add the wrapper to the page
        document.body.appendChild(wrapper);
                     
        //--------------------------------------------------------------------------
        // Check whether the point was created by the user or calculated by BRouter
        //--------------------------------------------------------------------------
        function isRouterPoint(pt) {

            const sourceEls = pt.getElementsByTagNameNS(RP_NS, "source");
            return sourceEls.length > 0 && sourceEls[0].textContent.endsWith("router");
        }
    }

    //------------------
    // Merge two stages
    //------------------
    function mergeStage() {
        // Register operation in process (to block other potential concurrent operations)
        context.operationInProcess = true;

        const stage = stages[context.editedStage];
        const stageIdx = stages.indexOf(stage);

        // Check that stage has at least one point
        if (!stage.points || stage.points.length < 1) {
            displayError(context.language === 'EN' ? 'Stage with no point cannot be merged' : 'Une étape sans point ne peut pas être fusionnée');

            context.operationInProcess = false;

            return;
        }

        // Find and highlight stages candidates for merge before and after the edited stage
        const beforeCandidStgs = [];
        const afterCandidStgs = [];
        const baCandidStgs = [];
        for (let j = 0; j < stages.length; j++) {
            if (j != context.editedStage) {
                const beforeDistance = haversine(stage.points[0].marker.getLatLng(), stages[j].points[stages[j].points.length - 1].marker.getLatLng());
                const afterDistance = haversine(stage.points[stage.points.length - 1].marker.getLatLng(), stages[j].points[0].marker.getLatLng());
                const DIST_THRESHOLD = 2;   // 2 km

                if (beforeDistance < DIST_THRESHOLD && afterDistance < DIST_THRESHOLD) {  // Points distant of less than 2 km before and after the edited stage
                    baCandidStgs.push(stages[j]);
                    stages[j].sections.forEach(section => {
                        section.polyline.setStyle({ color: colors.purple.deep }).setStyle({ dashArray: '9, 10' });
                        if (context.hideNonEdited)
                            section.polyline.addTo(map);
                    });
                    stages[j].points.forEach((point, k) => {
                        if (k === 0) point.marker.setIcon(getStageStartIcon('green', stages[j].color, 'light'));
                        else if (k === stages[j].points.length - 1) point.marker.setIcon(getStageEndIcon('red', stages[j].color, 'light'));
                        else point.marker.setIcon(getCircleIcon('purple', 'light'));
                        if (context.hideNonEdited)
                            point.marker.addTo(map);
                    });
                } else if (beforeDistance < DIST_THRESHOLD) {  // Points distant of less than 2 km before the edited stage
                    beforeCandidStgs.push(stages[j]);
                    stages[j].sections.forEach(section => {
                        section.polyline.setStyle({ color: colors.green.light }).setStyle({ dashArray: '9, 10' });
                        if (context.hideNonEdited)
                            section.polyline.addTo(map);
                    });
                    stages[j].points.forEach((point, k) => {
                        if (k === 0) point.marker.setIcon(getStageStartIcon('green', 'green', 'light'));
                        else if (k === stages[j].points.length - 1) point.marker.setIcon(getStageEndIcon('green', 'green', 'light'));
                        else point.marker.setIcon(getCircleIcon('green', 'light'));
                        if (context.hideNonEdited)
                            point.marker.addTo(map);
                    });
                } else if (afterDistance < DIST_THRESHOLD) {  // Points distant of less than 2 km after the edited stage
                    afterCandidStgs.push(stages[j]);
                    stages[j].sections.forEach(section => {
                        section.polyline.setStyle({ color: colors.red.light }).setStyle({ dashArray: '9, 10' });
                        if (context.hideNonEdited)
                            section.polyline.addTo(map);
                    });
                    stages[j].points.forEach((point, k) => {
                        if (k === 0) point.marker.setIcon(getStageStartIcon('red', 'red', 'light'));
                        else if (k === stages[j].points.length - 1) point.marker.setIcon(getStageEndIcon('red', 'red', 'light'));
                        else point.marker.setIcon(getCircleIcon('red', 'light'));
                        if (context.hideNonEdited)
                            point.marker.addTo(map);
                    });
                }
            }
        }
        if (baCandidStgs.length === 0 && beforeCandidStgs.length === 0 && afterCandidStgs.length === 0) {
            displayError(context.language === 'EN' ? "No other stage near enough to be merged" : "Pas d\'autre étape assez proche pour être fusionnée");

            context.operationInProcess = false;

            return;
        }

        disableStagePointsDragging(stages[context.editedStage]);
        
        // Define cursor with shakehands
        const svgHandshake = `
            <svg xmlns="http://www.w3.org/2000/svg" 
                width="24"
                height="24"
                viewBox="0 0 640 640">
                <path d="M300.9 149.2L184.3 278.8C179.7 283.9 179.9 291.8 184.8 296.7C215.3 327.2 264.8 327.2 295.3 296.7L327.1 264.9C331.3 260.7 336.6 258.4 342 258C348.8 257.4 355.8 259.7 361 264.9L537.6 440L608 384L608 96L496 160L472.2 144.1C456.4 133.6 437.9 128 418.9 128L348.5 128C347.4 128 346.2 128 345.1 128.1C328.2 129 312.3 136.6 300.9 149.2zM148.6 246.7L255.4 128L215.8 128C190.3 128 165.9 138.1 147.9 156.1L144 160L32 96L32 384L188.4 514.3C211.4 533.5 240.4 544 270.3 544L286 544L279 537C269.6 527.6 269.6 512.4 279 503.1C288.4 493.8 303.6 493.7 312.9 503.1L353.9 544.1L362.9 544.1C382 544.1 400.7 539.8 417.7 531.8L391 505C381.6 495.6 381.6 480.4 391 471.1C400.4 461.8 415.6 461.7 424.9 471.1L456.9 503.1L474.4 485.6C483.3 476.7 485.9 463.8 482 452.5L344.1 315.7L329.2 330.6C279.9 379.9 200.1 379.9 150.8 330.6C127.8 307.6 126.9 270.7 148.6 246.6z"/>
            </svg>
        `;
        map.getContainer().style.cursor = `url("data:image/svg+xml;utf8,${encodeURIComponent(svgHandshake)}") 8 8, crosshair`;

        // Define event handlers on stages candidates for merge before and after the edited stage
        baCandidStgs.forEach(stageBA => {
            for (let j = 0; j < stageBA.sections.length; j++) {
                const section = stageBA.sections[j];

                // Set event listener on section for click
                const boundHandler = clickForMergeBAInfo.bind(null, stageBA);
                section.polyline.addEventListener('click', boundHandler);    // Add event listener to section
                section.evtList.push({ target: section.polyline, type: 'click', handler: boundHandler, role: 'merge' });   // Register event listener 
            }

            const point1 = stageBA.points[0];

            const boundHandler1 = clickForMergeBefore.bind(null, stageBA);
            point1.marker.addEventListener('click', boundHandler1);    // Add event listener to section
            point1.evtList.push({ target: point1.marker, type: 'click', handler: boundHandler1, role: 'merge' });   // Register event listener 

            for (let j = 1; j < stageBA.points.length - 1; j++) {
                const point = stageBA.points[j];

                const boundHandler = clickForMergeBAInfo.bind(null, stageBA);
                point.marker.addEventListener('click', boundHandler);    // Add event listener to section
                point.evtList.push({ target: point.marker, type: 'click', handler: boundHandler, role: 'merge' });   // Register event listener 
            }

            const point2 = stageBA.points[stageBA.points.length - 1];

            const boundHandler2 = clickForMergeAfter.bind(null, stageBA);
            point2.marker.addEventListener('click', boundHandler2);    // Add event listener to section
            point2.evtList.push({ target: point2.marker, type: 'click', handler: boundHandler2, role: 'merge' });   // Register event listener 

        });

        // Define event handlers on stages candidates for merge before the edited stage
        beforeCandidStgs.forEach(stageBefore => {
            for (let j = 0; j < stageBefore.sections.length; j++) {
                const section = stageBefore.sections[j];

                // Set event listener on section for click
                const boundHandler = clickForMergeBefore.bind(null, stageBefore);
                section.polyline.addEventListener('click', boundHandler);    // Add event listener to section
                section.evtList.push({ target: section.polyline, type: 'click', handler: boundHandler, role: 'merge' });   // Register event listener 
            }

            for (let j = 0; j < stageBefore.points.length; j++) {
                const point = stageBefore.points[j];

                const boundHandler = clickForMergeBefore.bind(null, stageBefore);
                point.marker.addEventListener('click', boundHandler);    // Add event listener to point
                point.evtList.push({ target: point.marker, type: 'click', handler: boundHandler, role: 'merge' });   // Register event listener 
            }
        });

        // Define event handlers on stages candidates for merge after the edited stage
        afterCandidStgs.forEach(stageAfter => {
            for (let j = 0; j < stageAfter.sections.length; j++) {
                const section = stageAfter.sections[j];

                // Set event listener on section for click
                const boundHandler = clickForMergeAfter.bind(null, stageAfter);
                section.polyline.addEventListener('click', boundHandler);    // Add event listener to section
                section.evtList.push({ target: section.polyline, type: 'click', handler: boundHandler, role: 'merge' });   // Register event listener 
            }

            for (let j = 0; j < stageAfter.points.length; j++) {
                const point = stageAfter.points[j];

                const boundHandler = clickForMergeAfter.bind(null, stageAfter);
                point.marker.addEventListener('click', boundHandler);    // Add event listener to section
                point.evtList.push({ target: point.marker, type: 'click', handler: boundHandler, role: 'merge' });   // Register event listener 
            }
        });

        // Escape key handler just for merge
        function escKeyHandler(e) {
            if ((e.key || '').toLowerCase() === 'escape') {
                L.DomEvent.stopPropagation(e);  // Do not propagate event to map and document

                setNonEdtColors(baCandidStgs)   // Set candidates stages with non edit colors
                setNonEdtColors(beforeCandidStgs)   // Set candidates stages with non edit colors
                setNonEdtColors(afterCandidStgs)   // Set candidates stages with non edit colors

                removeMergeHandlers(baCandidStgs);  // Remove event handlers (that were added for merging)
                removeMergeHandlers(beforeCandidStgs);  // Remove event handlers (that were added for merging)
                removeMergeHandlers(afterCandidStgs);  // Remove event handlers (that were added for merging)
                     
                // Remove handlers and wrapper
                document.removeEventListener('keydown', escKeyHandler);

                enableStagePointsDragging(stage);

                map.getContainer().style.cursor = 'crosshair';

                context.operationInProcess = false;   // Stop blocking the other operations
            }
        }
        document.addEventListener('keydown', escKeyHandler);

        // Function to process clicks on polylines and markers
        async function clickForMergeBAInfo(stageRef, e) {
            displayError(context.language === 'EN' ? 'This stage can be merged on both sides of the edited stage. Click its first point to merge it before or its last point to merge it after.' : 
                'Cette étape peut être fusionnée de chaque côté de l\'étape en édition. Cliquer sur son premier point pour la fusionner avant ou sur son dernier point pour la fusionner après.')
        }

        // Function to process clicks on polylines and markers
        async function clickForMergeAfter(stageRef, e) {
            map.getContainer().style.cursor = 'progress';

            const iRef = stages.indexOf(stageRef);  // Retrieve stage index
            if (iRef === -1) {
                enableStagePointsDragging(stage);

                map.getContainer().style.cursor = 'crosshair';
            
                context.operationInProcess = false;

                return;
            }

            L.DomEvent.stopPropagation(e);  // Prevent map click from firing

            setNonEdtColors(baCandidStgs)   // Set candidates stages with non edit colors
            setNonEdtColors(beforeCandidStgs)   // Set candidates stages with non edit colors
            setNonEdtColors(afterCandidStgs)   // Set candidates stages with non edit colors
                     
            removeMergeHandlers(baCandidStgs);  // Remove event handlers (that were added for merging)
            removeMergeHandlers(beforeCandidStgs);  // Remove event handlers (that were added for merging)
            removeMergeHandlers(afterCandidStgs);  // Remove event handlers (that were added for merging)
            
            document.removeEventListener('keydown', escKeyHandler); //Remove Esc event handler (that were added for merging);

            let lastPt = stage.points[stage.points.length - 1].marker.getLatLng();
            let firstPt = stageRef.points[0].marker.getLatLng();
            if (lastPt.lat.toFixed(4) != firstPt.lat.toFixed(4) || lastPt.lng.toFixed(4) != firstPt.lng.toFixed(4)) {
                if (context.routerProfile != 'crow') {
                    let coordinates = [];
                    coordinates.push([lastPt.lng, lastPt.lat]);
                    coordinates.push([firstPt.lng, firstPt.lat]);
                    let calculatedPoints = null;
                    if (!context.routerProfile.startsWith('car'))
                        calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                    else
                        calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
                    if (!calculatedPoints) {      // When no route is found by BRouter
                        enableStagePointsDragging(stage);
            
                        setEnv4EdtStg(context.editedStage);    // To reset stages selected for merge to normal layout
                        
                        map.getContainer().style.cursor = 'crosshair';
                        
                        context.operationInProcess = false;                        
                        
                        return;
                    }
                    calculatedPoints = improvePolyGeom(calculatedPoints);  // Simplify geometry of new section by removing part of the points

                    // Check whether altitude was found for first point and find it if necessary
                    if (!calculatedPoints[0].alt || calculatedPoints[0].alt == null)
                        calculatedPoints[0] = await fetchOpenMeteoElevation(calculatedPoints[0]);

                    // Check whether altitude was found for last point and find it if necessary
                    if (!calculatedPoints[calculatedPoints.length -1].alt || calculatedPoints[calculatedPoints.length -1].alt == null)
                        calculatedPoints[calculatedPoints.length -1] = await fetchOpenMeteoElevation(calculatedPoints[calculatedPoints.length -1]);

                    const beforeState = { afterStage: stageRef, afterStageIdx: iRef, afterStageSectNb: stageRef.sections.length, beforePointLatlng: lastPt, 
                        afterPointLatlng: firstPt };
                    const afterState = { beforePointLatlng: calculatedPoints[0], afterPointLatlng: calculatedPoints[calculatedPoints.length - 1], 
                        linkSectionLatlngs: calculatedPoints };
                    execute(new Click2MergeAfter(stage, stageIdx, beforeState, afterState));
               } else {
                    const beforeState = { afterStage: stageRef, afterStageIdx: iRef, afterStageSectNb: stageRef.sections.length, beforePointLatlng: null, 
                        afterPointLatlng: null };
                    const afterState = { beforePointLatlng: null, afterPointLatlng: null, linkSectionLatlngs: [lastPt, firstPt] };
                    execute(new Click2MergeAfter(stage, stageIdx, beforeState, afterState));
                }
            } else {    // Last point of stageRef and first point of stage are the same
                const beforeState = { afterStage: stageRef, afterStageIdx: iRef, afterStageSectNb: stageRef.sections.length, beforePointLatlng: null, 
                    afterPointLatlng: null };
                const afterState = { beforePointLatlng: null, afterPointLatlng: null, linkSectionLatlngs: null };
                execute(new Click2MergeAfter(stage, stageIdx, beforeState, afterState));
            }

            enableStagePointsDragging(stages[context.editedStage]);
        
            map.getContainer().style.cursor = 'crosshair';
                
            context.operationInProcess = false;
        }

        // Function to process clicks on polylines and markers
        async function clickForMergeBefore(stageRef, e) {
            map.getContainer().style.cursor = 'progress';

            const iRef = stages.indexOf(stageRef);  // Retrieve stage index
            if (iRef === -1) {
                enableStagePointsDragging(stage);

                map.getContainer().style.cursor = 'crosshair';
            
                context.operationInProcess = false;   // To prevent firing the single click handler

                return;
            }

            L.DomEvent.stopPropagation(e);  // Prevent map click from firing

            setNonEdtColors(baCandidStgs)   // Set candidates stages with non edit colors
            setNonEdtColors(beforeCandidStgs)   // Set candidates stages with non edit colors
            setNonEdtColors(afterCandidStgs)   // Set candidates stages with non edit colors
                     
            removeMergeHandlers(baCandidStgs);  // Remove event handlers (that were added for merging)
            removeMergeHandlers(beforeCandidStgs);  // Remove event handlers (that were added for merging)
            removeMergeHandlers(afterCandidStgs);  // Remove event handlers (that were added for merging)
            
            document.removeEventListener('keydown', escKeyHandler); //Remove Esc event handler (that were added for merging);

            let lastPt = stageRef.points[stageRef.points.length - 1].marker.getLatLng();
            let firstPt = stage.points[0].marker.getLatLng();
            if (lastPt.lat.toFixed(4) != firstPt.lat.toFixed(4) || lastPt.lng.toFixed(4) != firstPt.lng.toFixed(4)) {
                if (context.routerProfile != 'crow') {
                    let coordinates = [];
                    coordinates.push([lastPt.lng, lastPt.lat]);
                    coordinates.push([firstPt.lng, firstPt.lat]);
                    let calculatedPoints = null;
                    if (!context.routerProfile.startsWith('car'))
                        calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                    else
                        calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
                    if (!calculatedPoints) {      // When no route is found by BRouter
                        enableStagePointsDragging(stage);

                        setEnv4EdtStg(context.editedStage);    // To reset stages selected for merge to normal layout
                        
                        map.getContainer().style.cursor = 'crosshair';
                        
                        context.operationInProcess = false;
                        
                        return;
                    }
                    calculatedPoints = improvePolyGeom(calculatedPoints);  // Simplify geometry of new section by removing part of the points

                    // Check whether altitude was found for first point and find it if necessary
                    if (!calculatedPoints[0].alt || calculatedPoints[0].alt == null)
                        calculatedPoints[0] = await fetchOpenMeteoElevation(calculatedPoints[0]);

                    // Check whether altitude was found for last point and find it if necessary
                    if (!calculatedPoints[calculatedPoints.length -1].alt || calculatedPoints[calculatedPoints.length -1].alt == null)
                        calculatedPoints[calculatedPoints.length -1] = await fetchOpenMeteoElevation(calculatedPoints[calculatedPoints.length -1]);

                    const beforeState = { beforeStage: stageRef, beforeStageIdx: iRef, beforeStageSectNb: stageRef.sections.length, beforePointLatlng: lastPt, 
                        afterPointLatlng: firstPt };
                    const afterState = { beforePointLatlng: calculatedPoints[0], afterPointLatlng: calculatedPoints[calculatedPoints.length - 1], 
                        linkSectionLatlngs: calculatedPoints };
                    execute(new Click2MergeBefore(stage, stageIdx, beforeState, afterState));
                } else {
                    const beforeState = { beforeStage: stageRef, beforeStageIdx: iRef, beforeStageSectNb: stageRef.sections.length, beforePointLatlng: null, 
                        afterPointLatlng: null };
                    const afterState = { beforePointLatlng: null, afterPointLatlng: null, linkSectionLatlngs: [lastPt, firstPt] };
                    execute(new Click2MergeBefore(stage, stageIdx, beforeState, afterState));
                }
            } else {    // Last point of stageRef and first point of stage are the same
                const beforeState = { beforeStage: stageRef, beforeStageIdx: iRef, beforeStageSectNb: stageRef.sections.length, beforePointLatlng: null, 
                    afterPointLatlng: null };
                const afterState = { beforePointLatlng: null, afterPointLatlng: null, linkSectionLatlngs: null };
                execute(new Click2MergeBefore(stage, stageIdx, beforeState, afterState));
            }

            map.getContainer().style.cursor = 'crosshair';
                
            enableStagePointsDragging(stages[context.editedStage]);
        
            context.operationInProcess = false;
        }

        // Function to remove the handlers created for merge
        function removeMergeHandlers(candidStages) {
            candidStages.forEach(stg => {
                for (const collection of [stg.sections, stg.points]) {
                    for (const item of collection) {
                        for (let j = item.evtList.length - 1; j >= 0; j--) {
                            const evt = item.evtList[j];
                            if (evt.role === 'merge') {
                                evt.target.removeEventListener(evt.type, evt.handler);
                                item.evtList.splice(j, 1);
                            }
                        }
                    }
                }
            });
        }

        function setNonEdtColors(candidStages) {
            candidStages.forEach(stage => {
                const shade = colors[stage.color].deep;
                stage.sections.forEach(section => {
                    section.polyline.setStyle({ color: shade, weight: routeWeights.neRoute, opacity: 1, fillOpacity: 0 })
                     .setStyle({ dashArray: null });   // Set layout
                    if (context.hideNonEdited)
                            section.polyline.remove();
                })
                stage.points.forEach((point, j) => {
                    if (j === 0 && stage.points.length === 1)
                        point.marker.setIcon(getStageStartEndIcon('purple', stage.color, 'deep'));
                    else if (j === 0)
                        point.marker.setIcon(getStageStartIcon('green', stage.color, 'deep'));
                    else if (j < stage.points.length - 1)
                        point.marker.setIcon(getTransparentIcon());
                    else
                        point.marker.setIcon(getStageEndIcon('red', stage.color, 'deep'));
                    if (context.hideNonEdited)
                        point.marker.remove();
                });
            });
        }
    }

    //---------------------------------------------
    // Query and display address at mouse position 
    //---------------------------------------------
    async function queryAddress() {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }

        if (context.addrPop && context.addrPop !== null)
            context.addrPop.remove();

        if (context.mouseCoordinates === null)
            return;

        if (context.cursorIsOutsideDocument)
            return;

        if (!context.mouseEvent)
            return;

        const overMap = map.getContainer().contains(context.mouseEvent.target);  // Pointer is on map OR on any map layer
     
        const overControl =                                     // Pointer is on control (zoom, geoloc, menu, etc.)
            context.mouseEvent.target.closest('.leaflet-control') ||
            context.mouseEvent.target.closest('.leaflet-control-row');

        const overPopup = context.mouseEvent.target.closest('.leaflet-popup');   // Pointer is on popup

        const overSidePanel = context.mouseEvent.target.closest('#sidePanel');

        // Do not display coordinates if mouse pointer is not on map, polyline or marker
        if (!overMap || overControl || overPopup || overSidePanel) {
            if (context.mouseCoordControl) {
                context.mouseCoordinates = null;
                context.mouseCoordControl.remove();
                context.mouseCoordControl = null;
            }
            return;
        }

        const oldCursor = map.getContainer().style.cursor;                
        map.getContainer().style.cursor = 'progress';

        const address = await fetchAddressWithNominatim(context.mouseCoordinates);

        let width = null;
        if (address.length <= 20)
            width = '120px';
        else
            width = '200px';

        // Create popup with stage information content
        context.addrPop = L.tooltip(
            { permanent: false, direction: 'top', opacity: 1 })
            .setLatLng(context.mouseCoordinates)
            .setContent(`
                <div style="text-align:left; font-size:12px; line-height:12px; max-width: none; width: ${width}; white-space:normal; overflow-wrap:break-word; ">${address}</div>
            `)
            .addTo(map);

        map.getContainer().style.cursor = oldCursor;
    }

    //----------------------------------------------
    // Query and display altitude at mouse position 
    //----------------------------------------------
    async function queryAltitude() {
        if (context.operationInProcess) {
            displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
            
            return;
        }

        if (context.altPop && context.altPop !== null)
            context.altPop.remove();

        if (context.mouseCoordinates === null)
            return;

        if (context.cursorIsOutsideDocument)
            return;

        if (!context.mouseEvent)
            return;

        const overMap = map.getContainer().contains(context.mouseEvent.target);  // Pointer is on map OR on any map layer
     
        const overControl =                                     // Pointer is on control (zoom, geoloc, menu, etc.)
            context.mouseEvent.target.closest('.leaflet-control') ||
            context.mouseEvent.target.closest('.leaflet-control-row');

        const overPopup = context.mouseEvent.target.closest('.leaflet-popup');   // Pointer is on popup

        const overSidePanel = context.mouseEvent.target.closest('#sidePanel');

        // Do not display coordinates if mouse pointer is not on map, polyline or marker
        if (!overMap || overControl || overPopup || overSidePanel) {
            if (context.mouseCoordControl) {
                context.mouseCoordinates = null;
                context.mouseCoordControl.remove();
                context.mouseCoordControl = null;
            }
            return;
        }

        const oldCursor = map.getContainer().style.cursor;                
        map.getContainer().style.cursor = 'progress';

        const latlng = await fetchOpenMeteoElevation(context.mouseCoordinates);

        // Create popup with stage information content
        context.altPop = L.tooltip(
            { permanent: false, direction: 'bottom', opacity: 1 })
            .setLatLng(latlng)
            .setContent(`
                <div style="text-align:left; font-size:12px; line-height:12px;">
                    <b>Altitude${context.language === 'EN' ? ':' : ' :'} </b>
                    ${
                        latlng.alt !== null
                            ? (
                                context.measurementUnits === 'ME'
                                    ? `${latlng.alt.toFixed(0)} m`
                                    : `${(latlng.alt / 0.3048).toFixed(0)} ft`
                            )
                            : (
                                context.language === 'EN'
                                    ? "Unknown"
                                    : "Inconnue"
                            )
                    }
                </div>
            `)
            .addTo(map);

        map.getContainer().style.cursor = oldCursor;
    }

    //-----------------------------
    // Quit edit interest place
    //-----------------------------
    function quitEditIntPl() {
        if (context.editedIntPl !== null) {
            const intPl = interestPlaces[context.editedIntPl];
        }
            
        setEnv4NonEdt();
    }

    //-----------------
    // Quit edit stage
    //-----------------
    function quitEditStage() {
        if (context.editedStage !== null) {
            const stage = stages[context.editedStage];

            if (stage.points && stage.points.length >= 2 && context.stageNRouteProfileDisplayed) {
                removeStageMapNChartMarkers();

                removeStageProfileControl();
            }

            /*if (stage.points && stage.points.length === 0)
                stages.splice(context.editedStage, 1);  // Remove empty stage
            
            context.editedStage = null;*/
        }

        setEnv4NonEdt();
    }

   //---------------------------------
    // Reset route (delete all stages)
    //---------------------------------
    function resetRoute() {
        context.operationInProcess = true;

        if (context.editedStage != null)
            setStg4NonEdt(context.editedStage, true);

        // Backup stages
        const stagesBackup = [];
        const interestPlacesBackup = [];

        const beforeState = { stages: stagesBackup, interestPlaces: interestPlacesBackup };
        const afterState = null;
        execute(new ResetRoute(beforeState, afterState));
        
        context.operationInProcess = false;
    }

   //---------------------------------
    // Retrieve settings from cookies
    //---------------------------------
    function retrieveSettingsFromCookies() {
        let language = getCookie("Language");
        if (language === '') {
            const navigatorLanguage = navigator.language;
            if (navigatorLanguage === 'fr' || navigatorLanguage === 'fr-FR' || navigatorLanguage === 'fr-fr')
                language = 'FR';
        }
        if (language === "FR") {
            context.language = "FR";
                    
            document.getElementById("page_title").innerHTML = 'Planificateur d\'itinéraire GPX';
       
            document.getElementById("author").innerHTML = 'Développé par Patrick Marie<br>(patricklmarie@gmail.com)';
        } else {
            context.language = "EN";
                    
            document.getElementById("page_title").innerHTML = 'GPX Route Planner';
       
            document.getElementById("author").innerHTML = 'Developed by Patrick Marie<br>(patricklmarie@gmail.com)';
        }

        const measurementUnits = getCookie("MeasurementUnits");
        if (measurementUnits === "IM")
            context.measurementUnits = 'IM';
        else
            context.measurementUnits = "ME";

        const menuDisplayed = getCookie("MainMenuDisplayed");
        if (menuDisplayed === '0')
            context.menuDisplayed = false;
        else
            context.menuDisplayed = true;

        const geolocationDisplayed = getCookie("GeolocationDisplayed");
        if (geolocationDisplayed === '0')
            context.geolocationDisplayed = false;
        else
            context.geolocationDisplayed = true;

        const locationFinderDisplayed = getCookie("LocationFinderDisplayed");
        if (locationFinderDisplayed === '0')
            context.locationFinderDisplayed = false;
        else
            context.locationFinderDisplayed = true;

        const stageNRouteDataDisplayed = getCookie("StageAndRouteDataDisplayed");
        if (stageNRouteDataDisplayed === '0')
            context.stageNRouteDataDisplayed = false;
        else
            context.stageNRouteDataDisplayed = true;

        const stageNRouteProfileDisplayed = getCookie("StageAndRouteProfileDisplayed");
        if (stageNRouteProfileDisplayed === '0')
            context.stageNRouteProfileDisplayed = false;
        else
            context.stageNRouteProfileDisplayed = true;

        const stageDefaultColor = getCookie("StageDefaultColor");
        if (stageDefaultColor === 'green' || stageDefaultColor === 'red' ||stageDefaultColor === 'purple')
            context.stageDefaultColor = stageDefaultColor;
        else
            context.stageDefaultColor = 'blue';

        const intPlDefaultColor = getCookie("InterestPlaceDefaultColor");
        if (intPlDefaultColor === 'blue' || intPlDefaultColor === 'red' || intPlDefaultColor === 'purple')
            context.intPlDefaultColor = intPlDefaultColor;
        else
            context.intPlDefaultColor = 'green';

        const forceColorAtImport = getCookie("ForceColorAtImport");
        if (forceColorAtImport === '' || forceColorAtImport === '0')
            context.forceColorAtImport = false;
        else
            context.forceColorAtImport = true;

        const smallerIcons = getCookie("UseSmallerIcons");
        if (smallerIcons === '' || smallerIcons === '0')
            context.smallerIcons = false;
        else
            context.smallerIcons = true;

        const hideNonEdited = getCookie("HideNonEditedStages");
        if (hideNonEdited === '' || hideNonEdited === '0')
            context.hideNonEdited = false;
        else
            context.hideNonEdited = true;

        const baseMap = getCookie("BaseMap");
        let found = false;
        if (baseMap !== '') {
            Object.keys(baseMaps).forEach(bm => {
                if (baseMap === bm)
                    found = true;
            });
        }
        if (found)
            context.baseMap = baseMap;
        else
            context.baseMap = 'otm';
        if (context.baseMap === 'hiking' || context.baseMap === 'cycling')
            baseMaps.osm.addTo(map);
        baseMaps[context.baseMap].addTo(map);

        const routerProfile = getCookie("RouterProfile");
        found = false;
        if (routerProfile !== '') {
            if (context.language === 'FR') {
                Object.values(routerProfilesFrLabels).forEach(intPl => {
                    if (routerProfile === intPl)
                        found = true;
                });
            } else {
                Object.values(routerProfilesEnLabels).forEach(intPl => {
                    if (routerProfile === intPl)
                        found = true;
                });
            }
        }
        if (found)
            context.routerProfile = routerProfile;
        else
            context.routerProfile = 'trekking';
    }

    //-------------------------
    // Reverse stage direction
    //-------------------------
    async function reverseStg() {
        context.operationInProcess = true;

        if (context.editedStage === null) {
            context.operationInProcess = false;

            return;
        }

        map.getContainer().style.cursor = 'progress';

        const stage = stages[context.editedStage];

        const stageBefore = copy(stage);
        const stageAfter = copy(stage);

        disableStagePointsDragging(stage);

        // Collect stage points coordinates in reverse order
        const latlngs = [];
        stage.points.forEach(point => {
            latlngs.unshift(point.marker.getLatLng());
        });

        if (latlngs.length < 2) {
            enableStagePointsDragging(stage);
    
            map.getContainer().style.cursor = 'crosshair';

            context.operationInProcess = false;

            return;
        }

        if (context.routerProfile != 'crow') {    // When BRouter used to find a route
            let coordinates = [];
            latlngs.forEach(latlng => {
                    coordinates.push([latlng.lng, latlng.lat]);
            });
            let calculatedPoints = null;
            if (!context.routerProfile.startsWith('car'))
                calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
            else
                calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
            if (!calculatedPoints) {    // When no route is found by BRouter
                enableStagePointsDragging(stage);
        
                map.getContainer().style.cursor = 'crosshair';

                context.operationInProcess = false;

                return;
            }

            calculatedPoints = improvePolyGeom(calculatedPoints);

            stageAfter.points.length = 0;
            stageAfter.sections.length = 0;

            while (calculatedPoints.length > 0) {
                if (calculatedPoints.length > 100) {
                    const calculatedPoints2 = calculatedPoints.slice(0, 100);
                    calculatedPoints = calculatedPoints.slice(99);

                    if (!calculatedPoints2[0].alt)
                        calculatedPoints2[0] = await fetchOpenMeteoElevation(calculatedPoints2[0]);
                    
                    if (!calculatedPoints2[calculatedPoints2.length - 1].alt) {
                        calculatedPoints2[calculatedPoints2.length - 1] = await fetchOpenMeteoElevation(calculatedPoints2[calculatedPoints2.length - 1]);
                        calculatedPoints[0] = calculatedPoints2[calculatedPoints2.length - 1];
                    }

                    if (stageAfter.points.length === 0)     // First point
                        stageAfter.points.push({ 'latlng': calculatedPoints2[0] })

                    stageAfter.sections.push({ 'latlngs': calculatedPoints2 });

                    stageAfter.points.push({ 'latlng': calculatedPoints2[calculatedPoints2.length - 1] });
                } else {
                    const calculatedPoints2 = calculatedPoints.slice();
                    calculatedPoints.length = 0;

                    if (!calculatedPoints2[0].alt)
                        calculatedPoints2[0] = await fetchOpenMeteoElevation(calculatedPoints2[0]);
                    
                    if (calculatedPoints2.length > 1 && !calculatedPoints2[calculatedPoints2.length - 1].alt)
                        calculatedPoints2[calculatedPoints2.length - 1] = await fetchOpenMeteoElevation(calculatedPoints2[calculatedPoints2.length - 1]);

                    if (stageAfter.points.length === 0)     // First point
                        stageAfter.points.push({ 'latlng': calculatedPoints2[0] })

                    stageAfter.sections.push({ 'latlngs': calculatedPoints2 });

                    stageAfter.points.push({ 'latlng': calculatedPoints2[calculatedPoints2.length - 1] });
                }
            }
        } else {    // When BRouter is not used
            latlngs.forEach((latlng, j) =>{
                // Update stage's points and sections
                if (j > 0) 
                    stageAfter.sections[j - 1].latlngs = [latlngs[j - 1], latlngs[j]];

                stageAfter.points[j].latlng = latlngs[j];
            });
        }

        const beforeState = { stage: stageBefore };
        const afterState = { stage: stageAfter };
        execute(new ReverseStage(stage, context.editedStage, beforeState, afterState));

        enableStagePointsDragging(stage);
        
        map.getContainer().style.cursor = 'crosshair';
        
        context.operationInProcess = false;

        function copy(stage) {
            const stage2 = {
                name: stage.name,
                color: stage.color,
                points: [],
                sections: []                  
            }

            if (stage.points) {
                stage.points.forEach(point => {
                    stage2.points.push({ 'latlng': point.marker.getLatLng() });
                })
            }

            if (stage.sections) {
                stage.sections.forEach(section => {
                    stage2.sections.push({ 'latlngs': section.polyline.getLatLngs(), 'routerProfile': section.routerProfile });
                })
            }

            return stage2;
        }
    }

    //------------
    // Set cookie
    //------------
    function setCookie(cname, cvalue, exdays) {
        const d = new Date();
        d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
        let expires = "expires="+d.toUTCString();
        document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/";
    }

    //-----------------------------------------------------------------------
    // Set document and map event listeners for edit interest place status
    //-----------------------------------------------------------------------
    function setDocMap4EdtIntPl(i) {
        context.editedIntPl = i;    // Record edited stage number

        let holdTimer = null;
        let longPressTriggered = false;

        // Delete non permanent event listeners on doc
        for (const { target, type, handler } of documentEvtList)
            target.removeEventListener(type, handler);
        documentEvtList.splice(0);  // Remove event listeners from registered list

        // Set non permanent event listeners for key down on doc (for stage edition)
        function doc_keydown(e) {
            if (context.operationInProcess) {
                return;
            }

            const key = (e.key || '').toLowerCase();

            // If the user is typing in an input or textarea, ignore shortcuts
            const tag = (e.target && e.target.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) {
                return; // don't handle t, r, s, etc.
            }

            if (key === 'escape') {     // When user presses 'escape' (to quit edit mode)
                e.preventDefault();
                
                quitEditIntPl();
            } else if (key === 'd' || key === 'delete') {     // When user presses 'd' (to delete current interest place)
                e.preventDefault();

                if (confirm(context.language === 'EN' ? "Are you sure you want to delete the edited interest place?" : "Etes-vous sûr de vouloir supprimer le lieu d\'intérêt en cours d'édition ?")) 
                    deleteIntPl(context.editedIntPl);
            } else if (key === 'f') {     // When user presses 'f' (to focus on renarkable place)
                e.preventDefault();

                focusOnIntPl();
            } else if (key === 'n') {     // When user presses 'n' (to set/change interest place name)
                e.preventDefault();

                setIntPlName();
            } else if (key === 'c') {     // When user presses 'c' (to set/change interest place color)
                e.preventDefault();

                changeIntPlColor(context.intPlDefaultColor);
            }
        }
        document.addEventListener('keydown', doc_keydown);      // Add event listener to document
        documentEvtList.push({ target: document, type: 'keydown', handler: doc_keydown });  // Record event listener

        map.getContainer().style.cursor = 'crosshair';

        // Delete non permanent event listeners on map
        for (const { target, type, handler } of mapEvtList)
            target.removeEventListener(type, handler);
        mapEvtList.splice(0);  // Remove event listeners from registered list

        // Set event listener on map for simple click
        const map_click = (function() {
            return function(e) {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                    return;
                }
            
                // If a double-click is coming, cancel this click
                if (context.clickTimeout) {
                    clearTimeout(context.clickTimeout);
                    context.clickTimeout = null;
                }

                // If a drag just happened, skip this click
                if (context.suppressNextClick) {
                    context.suppressNextClick = false;      // Reset for next time
                    return;
                }
  
                map.getContainer().style.cursor = 'progress';

                context.clickTimeout = setTimeout(async () => {     // Delay the action of 350 ms to see if a dblclick follows
                    context.operationInProcess = true;

                    context.clickTimeout = null;

                    if (context.editedIntPl !== null)
                        setIntPl4NonEdt(context.editedIntPl);    // Start editing a new stage
            
                    const afterState = { point: e.latlng };
                    execute(new ClickOnMap2AddIntPl(null, null, {}, afterState));

                    map.getContainer().style.cursor = 'crosshair';

                    context.operationInProcess = false;
                }, 350);
            };
        })(interestPlaces[i]);
        map.addEventListener('click', map_click);       // Add event listener to map
        mapEvtList.push({ target: map, type: 'click', handler: map_click });    // Register event listener

        // Set event listener on map for double-click
        function map_dblclick(e) {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
            
            context.operationInProcess = true;

            map.getContainer().style.cursor = 'progress';

            // Cancel single-click if double-click detected
            if (context.clickTimeout) {
                clearTimeout(context.clickTimeout);
                context.clickTimeout = null;
            }

            quitEditIntPl();    // Finish editing the current stage
                    
            setEnv4EdtStg(null);    // Start editing a new stage

            map.getContainer().style.cursor = 'crosshair';

            context.operationInProcess = false;
        }
        map.addEventListener('dblclick', map_dblclick);     // Add listener to map
        mapEvtList.push({ target: map, type: 'dblclick', handler: map_dblclick });    //Register listener

        // On real pan start
        function map_dragstart(e) {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            map.getContainer().style.cursor = 'grabbing';
            //context.suppressNextClick = true;
        }
        map.addEventListener('dragstart', map_dragstart);   // Add event listener to map
        mapEvtList.push({ target: map, type: 'dragstart', handler: map_dragstart });    //Register listener

        // On pan end
        function map_dragend(e) {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            map.getContainer().style.cursor = 'crosshair';
            context.suppressNextClick = false;
        }
        map.addEventListener('dragend', map_dragend);   // Add event listener to map
        mapEvtList.push({ target: map, type: 'dragend', handler: map_dragend });    //Register listener

        function map_mousedown(e) {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            longPressTriggered = false;

            holdTimer = setTimeout(() => {
                longPressTriggered = true;
                map.getContainer().style.cursor = 'grabbing';
                //context.suppressNextClick = true;   // key line
            }, 350);
        }
        map.addEventListener('mousedown', map_mousedown);   // Add event listener to map
        mapEvtList.push({ target: map, type: 'mousedown', handler: map_mousedown });    //Register listener

        function map_mouseup(e) {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            clearTimeout(holdTimer);
            map.getContainer().style.cursor = 'crosshair';
        }
        map.addEventListener('mouseup', map_mouseup);   // Add event listener to map
        mapEvtList.push({ target: map, type: 'mouseup', handler: map_mouseup });    //Register listener

        // Set event listener on section for mousemove
        const map_mousemove = (function() {
            return function(e) {
                if (context.addrPop && context.addrPop !== null)
                    context.addrPop.remove();

                if (context.altPop && context.altPop !== null)
                    context.altPop.remove();
            }
        })(stages[i]);
        map.addEventListener('mousemove', map_mousemove);    // Add event listener  to map
        mapEvtList.push({ target: map, type: 'mousemove', handler: map_mousemove });  // Register event listener    
    }

    //------------------------------------------------------------
    // Set document and map event listeners for edit stage status
    //------------------------------------------------------------
    function setDocMap4EdtStg(i) {
        context.editedStage = i;    // Record edited stage number

        let holdTimer = null;
        let longPressTriggered = false;

        // Set permanent event listeners (just the first time). They are not registered because they never need to be removed
        if (context.initializationInProcess) {
            // When user presses "h", display the altitude at the cursor position
            window.addEventListener("keydown", (e) => {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    return;
                }
    
                const key = (e.key || '').toLowerCase();

                if (e.ctrlKey && key === 'h')
                    return;
                else if (key === 'h') {
                    e.preventDefault();

                    queryAltitude();    // Start editing a new interest place
                } else if (key === '?') {
                    e.preventDefault();

                    queryAddress();    // Start editing a new interest place
                }
            });

            window.addEventListener("mouseout", (e) => {
                if (!e.relatedTarget) {
                    context.cursorIsOutsideDocument = true;

                    if (context.mouseCoordControl) {
                        context.mouseCoordControl.remove();
                        context.mouseCoordControl = null;
                    }
                }
            });

            window.addEventListener("mouseover", () => {
                context.cursorIsOutsideDocument = false;
            });

            // Set permanent event listeners on doc for key pressed (one time for all time)
            function doc_keydown_perm(e) {    
                if (context.operationInProcess) {
                    if (e.key !== 'Escape')
                        displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    return;
                }
    
                const key = (e.key || '').toLowerCase();

                if (e.ctrlKey && key === 'e') {   // When user presses Ctrl + 'e' (to export route to GPX file)
                    e.preventDefault();

                    exportRouteToGPX();
                } else if (e.ctrlKey && key === 'f') {   // When user presses Ctrl + 'f' (to focus the map on the route)
                    e.preventDefault();

                    focusOnRoute();
                } else if (e.ctrlKey && key === 'i') {   // When user presses Ctrl + 'e' (to export route to GPX file)
                    e.preventDefault();

                    importRouteFromGPX();
                } else if (e.ctrlKey && key === 'h') {   // When user presses 'h' (to request help)
                    e.preventDefault();

                    const w = window.open('', '_blank');
                    w.document.title = context.language === 'EN'
                        ? 'GPX Route Planner – Help'
                        : 'Planificateur d’Itinéraires GPX – Aide';

                    w.document.body.innerHTML = context.language === 'EN'
                        ? getHelpContentEn()
                        : getHelpContentFr();

                    w.document.close();
                } else if (e.ctrlKey && key === 'p') {   // When user presses Ctrl + 'e' (to export route to GPX file)
                    e.preventDefault();

                    if (context.editedStage !== null)
                        quitEditStage();
                    else if (context.editedIntPl !== null)
                        quitEditIntPl();

                    setEnv4EdtIntPl(null);    // Start editing a new interest place
                } else if (e.ctrlKey && key === 'r') {   // When user presses Ctrl + 'r' (to reset the route)
                    e.preventDefault();

                    if (confirm(context.language === 'EN' ? "Are you sure you want to reset the route?" : "Etes-vous sûr de vouloir réinitialiser l'itinéraire ?")) 
                        resetRoute();
                } else if (e.ctrlKey && key === 'y') {   // When user presses Ctrl + 'y' (to redo last action undone)
                    e.preventDefault();

                    const cmd = redoStack.pop();
                    if (!cmd) 
                        return;
                    cmd.redo();
                    undoStack.push(cmd);
                } else if (e.ctrlKey && key === 'z') {   // When user presses Ctrl + 'z' (to undo last action)
                    e.preventDefault();

                    const cmd = undoStack.pop();
                    if (!cmd) 
                        return;
                    cmd.undo();
                    redoStack.push(cmd);
                } else if (e.ctrlKey && key === '$') {   // When user presses 'h' (to request help)
                    e.preventDefault();

                    dumpRoute ();
                }
            }
            document.addEventListener('keydown', doc_keydown_perm);  // Add event listener to document

            const doc_pointermove = (function() {
                return function(e) {
                    // Convert screen coordinates to map container coordinates
                    const containerPoint = map.mouseEventToContainerPoint(e);

                    // Convert container coordinates to geographic coordinates
                    const latlng = map.containerPointToLatLng(containerPoint);

                    displayMouseCoordinates(e, latlng);
                }
            })();
            document.addEventListener("pointermove", doc_pointermove);

            context.initializationInProcess = false;
        }

        // Delete non permanent event listeners on doc
        for (const { target, type, handler } of documentEvtList)
            target.removeEventListener(type, handler);
        documentEvtList.splice(0);  // Remove event listeners from registered list

        // Set non permanent event listeners for key down on doc (for stage edition)
        function doc_keydown(e) {
            if (context.operationInProcess) {
                return;
            }

            const key = (e.key || '').toLowerCase();

            // If the user is typing in an input or textarea, ignore shortcuts
            const tag = (e.target && e.target.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) {
                return; // don't handle t, r, s, etc.
            }

            if (key === 'escape') {     // When user presses 'escape' (to quit edit mode)
                e.preventDefault();
                quitEditStage();
            } else if (key === 'd' || key === 'delete') {     // When user presses 'd' (to delete current stage)
                e.preventDefault();

                if (confirm(context.language === 'EN' ? "Are you sure you want to delete the edited stage?" : "Etes-vous sûr de vouloir supprimer l'étape en cours d'édition ?")) 
                    deleteStg(context.editedStage);
            } else if (key === 'f') {     // When user presses 'f' (to set/change stage name)
                e.preventDefault();

                focusOnStage();
            } else if (key === 'n') {     // When user presses 'n' (to set/change stage name)
                e.preventDefault();

                setStgName();
            } else if (key === 'c') {     // When user presses 'c' (to set/change interest place color)
                e.preventDefault();

                changeStageColor(context.stageDefaultColor);
            } else if (key === 'b') {     // When user presses 'b' (to move the stage to the previous position in the list)
                e.preventDefault();

                changeStagePosition('before');
            } else if (key === 'a') {     // When user presses 'a' (to move the stage to the next position in the list)
                e.preventDefault();

                changeStagePosition('after');
            } else if (key === 'u') {     // When user presses 'u' (to delete stage's last point)
                e.preventDefault();

                deleteLastPt();
            } else if (key === 'v') {     // When user presses 'v' (to delete stage's first point)
                e.preventDefault();

                deleteFirstPt();
            } else if (key === 'r') {   // When user presses 'r' (to reverse the stage's direction)
                e.preventDefault();

                reverseStg();
            } else if (key === 's') {   // When user presses 's' (to split the stage
                e.preventDefault();

                splitStage();
            } else if (key === 'm') {   // When user presses 'm' (to merge the stage with another)
                e.preventDefault();

                mergeStage();
            }
        }
        document.addEventListener('keydown', doc_keydown);      // Add event listener to document
        documentEvtList.push({ target: document, type: 'keydown', handler: doc_keydown });  // Record event listener

        map.getContainer().style.cursor = 'crosshair';

        // Delete non permanent event listeners on map
        for (const { target, type, handler } of mapEvtList)
            target.removeEventListener(type, handler);
        mapEvtList.splice(0);  // Remove event listeners from registered list

        // Set event listener on map for simple click
        const map_click = (function() {
            return function(e) {
                if (context.operationInProcess) {
                    return;
                }

                if (context.editedStage === null) 
                    return;

                const stageRef = stages[context.editedStage];
                const iRef = context.editedStage;

                // If a double-click is coming, cancel this click
                if (context.clickTimeout) {
                    clearTimeout(context.clickTimeout);
                    context.clickTimeout = null;
                }

                // If a drag just happened, skip this click
                if (context.suppressNextClick) {
                    context.suppressNextClick = false;      // Reset for next time
                    return;
                }

                context.clickTimeout = setTimeout(async () => {     // Delay the action of 350 ms to see if a dblclick follows
                    context.operationInProcess = true;

                    context.clickTimeout = null;
            
                    map.getContainer().style.cursor = 'progress';

                    disableStagePointsDragging(stageRef);
            
                    let latlng = e.latlng;      // Extract click coordinates
                    let latlngPrev0 = null;        // Initial position of previous point
                    let latlngPrev = null;         // New position of previous point
                    let calculatedPoints = null;
                    if (context.routerProfile != 'crow')  {     // Use BRouter
                        if (stageRef.points.length > 0) {     // Not first point of stage
                            // Search a route to this point with BRouter
                            const lastPointLatlng = stageRef.points[stageRef.points.length - 1].marker.getLatLng();    // Retrieve previous point coordinates
                            let coordinates = [];
                            coordinates.push([lastPointLatlng.lng, lastPointLatlng.lat]);
                            coordinates.push([latlng.lng, latlng.lat]);      // Prepare coordinates to be submitted to BRouter
                            if (!context.routerProfile.startsWith('car'))
                                calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                            else
                                calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla

                            if (!calculatedPoints) {      // When no route is found by BRouter
                                enableStagePointsDragging(stageRef);
            
                                map.getContainer().style.cursor = 'crosshair';
                                
                                context.operationInProcess = false;
                                
                                return;
                            }
                            calculatedPoints = improvePolyGeom(calculatedPoints);  // Simplify geometry of new section by removing part of the points

                            // Check whether altitude was found for first point and find it if necessary
                            if (!calculatedPoints[0].alt)
                                calculatedPoints[0] = await fetchOpenMeteoElevation(calculatedPoints[0]);

                            // Check whether altitude was found for last point and find it if necessary
                            if (!calculatedPoints[calculatedPoints.length - 1].alt)
                                calculatedPoints[calculatedPoints.length - 1] = await fetchOpenMeteoElevation(calculatedPoints[calculatedPoints.length - 1]);
                            
                            latlng = calculatedPoints[calculatedPoints.length - 1];     // Adjust new point's position using BRouter response

                            // Prepare to adjust previous point's and previous section's positions using BRouter response
                            const pt0 = stageRef.points[stageRef.points.length - 1].marker.getLatLng();
                            const pt1 = calculatedPoints[0];
                            if (pt0.lat.toFixed(4) !== pt1.lat.toFixed(4) || pt0.lng.toFixed(4) !== pt1.lng.toFixed(4)) {
                                latlngPrev0 = pt0;
                                latlngPrev = pt1;
                            }

                        } else {    // First point
                            // Search the nearest reachable point with BRouter
                            let coordinates = [];
                            coordinates.push([latlng.lng, latlng.lat]);
                            coordinates.push([latlng.lng, latlng.lat]);
                            if (!context.routerProfile.startsWith('car'))
                                calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                            else
                                calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
                            if (!calculatedPoints) {   // No route found
                                enableStagePointsDragging(stageRef);
            
                                map.getContainer().style.cursor = 'crosshair';
                                
                                context.operationInProcess = false;
                                
                                return;
                            }
                            latlng = calculatedPoints[0];       // Adjust position to be assigned to new point

                            // Check whether altitude was found for new point and find it if necessary
                            if (!latlng.alt) {
                                latlng = await fetchOpenMeteoElevation(latlng);
                                calculatedPoints[0] = latlng;
                            }
                        }
                    } else {    // Do not use BRouter
                        if (stageRef.points.length > 0) {       // Not first point of stage
                            latlng = await fetchOpenMeteoElevation(latlng);
                            calculatedPoints = [stageRef.points[stageRef.points.length - 1].marker.getLatLng(), latlng];     // Two points array to be used to create polyline
                        } else          // First point
                            latlng = await fetchOpenMeteoElevation(latlng);
                    }

                    const beforeState = { previousPoint: latlngPrev0 };
                    const afterState = { previousPoint: latlngPrev, nextPoint: latlng, newPoints: calculatedPoints };
                    execute(new ClickOnMap2AddPoint(stageRef, iRef, beforeState, afterState));

                    enableStagePointsDragging(stageRef);
            
                    map.getContainer().style.cursor = 'crosshair';

                    context.operationInProcess = false;
                }, 350);
            };
        })(stages[i]);
        map.addEventListener('click', map_click);       // Add event listener to map
        mapEvtList.push({ target: map, type: 'click', handler: map_click });    // Register event listener

        // Set event listener on map for double-click
        function map_dblclick(e) {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }

            context.operationInProcess = true;
            
            map.getContainer().style.cursor = 'progress';
 
            // Cancel single-click if double-click detected
            if (context.clickTimeout) {
                clearTimeout(context.clickTimeout);
                context.clickTimeout = null;
            }

            quitEditStage();    // Finish editing the current stage
                    
            setEnv4EdtStg(null);    // Start editing a new stage

            map.getContainer().style.cursor = 'crosshair';

            context.operationInProcess = false;
        }
        map.addEventListener('dblclick', map_dblclick);     // Add listener to map
        mapEvtList.push({ target: map, type: 'dblclick', handler: map_dblclick });    //Register listener

        // On real pan start
        function map_dragstart(e) {
            if (context.operationInProcess) {
                return;
            }
    
            map.getContainer().style.cursor = 'grabbing';
        }
        map.addEventListener('dragstart', map_dragstart);   // Add event listener to map
        mapEvtList.push({ target: map, type: 'dragstart', handler: map_dragstart });    //Register listener

        // On pan end
        function map_dragend(e) {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            map.getContainer().style.cursor = 'crosshair';
            context.suppressNextClick = false;
        }
        map.addEventListener('dragend', map_dragend);   // Add event listener to map
        mapEvtList.push({ target: map, type: 'dragend', handler: map_dragend });    //Register listener

        function map_mousedown(e) {
            if (context.operationInProcess) {
                return;
            }
    
            longPressTriggered = false;

            holdTimer = setTimeout(() => {
                longPressTriggered = true;
                map.getContainer().style.cursor = 'grabbing';
                //context.suppressNextClick = true;   // key line
            }, 350);
        }
        map.addEventListener('mousedown', map_mousedown);   // Add event listener to map
        mapEvtList.push({ target: map, type: 'mousedown', handler: map_mousedown });    //Register listener

        function map_mouseup(e) {
            if (context.operationInProcess) {
                return;
            }
    
            clearTimeout(holdTimer);
            map.getContainer().style.cursor = 'crosshair';
        }
        map.addEventListener('mouseup', map_mouseup);   // Add event listener to map
        mapEvtList.push({ target: map, type: 'mouseup', handler: map_mouseup });    //Register listener

        // Set event listener on map for mousemove
        const map_mousemove = (function() {
            return function(e) {
                if (context.addrPop && context.addrPop !== null)
                    context.addrPop.remove();

                if (context.altPop && context.altPop !== null)
                    context.altPop.remove();

                if (!context.stageNRouteProfileDisplayed || context.editedStage === null || !context.stageProfileControl) 
                    return;

                const stageRef = stages[context.editedStage];
                const iRef = context.editedStage;

                if (!stageRef) 
                    return;

                let { sectionIdx: sectIdx, pointIdx: ptIdx, distance: distance } = findClosestSectPointDistOnStage(stageRef, e.latlng);
                if (sectIdx > 0 && ptIdx === 0) {
                    sectIdx--;
                    ptIdx = stageRef.sections[sectIdx].polyline.getLatLngs().length - 1;
                }

                if (distance <= 30) {
                    const latlng = stageRef.sections[sectIdx].polyline.getLatLngs()[ptIdx];

                    if (context.stageProfileMapMarker)
                        context.stageProfileMapMarker.setLatLng(latlng);
                    else
                        context.stageProfileMapMarker = L.circleMarker(latlng, { pane: 'markerEditPane', radius: 3, color: 'red', fill: true, fillColor: 'red', fillOpacity: 1, interactive: false }).addTo(map);

                    if (context.stageProfileChartRevIdx && context.stageProfileChartRevIdx[sectIdx] && context.stageProfileChartRevIdx[sectIdx][ptIdx] != undefined) {
                        const idx = context.stageProfileChartRevIdx[sectIdx][ptIdx];
    
                        const dist = context.stageProfileChartPoints[idx].x;
                        const alt = context.stageProfileChartPoints[idx].y;

                        const chart = context.stageProfileChart;

                        chart.setActiveElements([{
                            datasetIndex: 0,
                            index: idx
                        }]);

                        chart.tooltip.setActiveElements([{
                            datasetIndex: 0,
                            index: idx
                        }], {
                            x: dist,
                            y: alt
                        });

                        chart.update();
                    }
                } else {
                    if (!context.stageProfileControl || !context.stageProfileMapMarker) 
                        return;
                    else 
                        removeStageMapNChartMarkers();
                }
            }
        })(stages[i]);
        map.addEventListener('mousemove', map_mousemove);    // Add event listener  to map
        mapEvtList.push({ target: map, type: 'mousemove', handler: map_mousemove });  // Register event listener    
    }

    //-----------------------------------------
    // Set document and map to non edit status
    //-----------------------------------------
    function setDocMap4NonEdt() {
        // Delete event listeners on doc for edit status
        for (const { target, type, handler } of documentEvtList)
            target.removeEventListener(type, handler);
        documentEvtList.splice(0);  // Clear registered event listeners

        map.getContainer().style.cursor = 'grabbing';

        // Delete event listeners on map for edit status
        for (const { target, type, handler } of mapEvtList)
            target.removeEventListener(type, handler);
        mapEvtList.splice(0);

        // Set event listener on map for double-click
        function map_dblclick(e) {
            if (context.operationInProcess) {
                displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                
                return;
            }
    
            context.operationInProcess = true;

            map.getContainer().style.cursor = 'progress';
 
            setEnv4EdtStg(null);    // Start editing a new stage

            map.getContainer().style.cursor = 'crosshair';

            context.operationInProcess = false;
        }
        map.addEventListener('dblclick', map_dblclick);     // Add listener to map
        mapEvtList.push({ target: map, type: 'dblclick', handler: map_dblclick });    //Register listener

        // Set event listener on map when mouse cursor hovers a section of the route
        const map_mousemove = (function() {
            return function(e) {
                if (context.addrPop && context.addrPop !== null)
                    context.addrPop.remove();

                if (context.altPop && context.altPop !== null)
                    context.altPop.remove();

                if (!context.stageNRouteProfileDisplayed || context.editedStage !== null || !context.routeProfileControl) 
                    return;

                stages.forEach((stage, i) => {
                    let { stageIdx: stageIdx, sectionIdx: sectIdx, pointIdx: ptIdx, distance: distance } = findClosestSectPointDistOnRoute(e.latlng);
                    if (sectIdx > 0 && ptIdx === 0) {
                        sectIdx--;
                        ptIdx = stages[stageIdx].sections[sectIdx].polyline.getLatLngs().length - 1;
                    }

                    if (distance <= 30) {
                        const latlng = stages[stageIdx].sections[sectIdx].polyline.getLatLngs()[ptIdx];

                        if (context.routeProfileMapMarker)
                            context.routeProfileMapMarker.setLatLng(latlng);
                        else
                            context.routeProfileMapMarker = L.circleMarker(latlng, { pane: 'markerNEPane', radius: 3, color: 'red', fill: true, fillColor: 'red', fillOpacity: 1, interactive: false }).addTo(map);

                        if (context.routeProfileChartRevIdx && context.routeProfileChartRevIdx[stageIdx] && context.routeProfileChartRevIdx[stageIdx][sectIdx] && 
                         context.routeProfileChartRevIdx[stageIdx][sectIdx][ptIdx] != undefined) {
                            const idx = context.routeProfileChartRevIdx[stageIdx][sectIdx][ptIdx];

                            const dist = context.routeProfileChartPoints[idx].x;
                            const alt = context.routeProfileChartPoints[idx].y;

                            const chart = context.routeProfileChart;

                            chart.setActiveElements([{
                                datasetIndex: 0,
                                index: idx
                            }]);

                            chart.tooltip.setActiveElements([{
                                datasetIndex: 0,
                                index: idx
                            }], {
                                x: dist,
                                y: alt
                            });

                            chart.update();
                        }
                    } else {
                        if (!context.routeProfileControl || !context.routeProfileMapMarker) 
                            return;
                        else 
                            removeRouteMapNChartMarkers();
                    }
                });
            }
        })();
        map.addEventListener('mousemove', map_mousemove);    // Add event listener  to map
        mapEvtList.push({ target: map, type: 'mousemove', handler: map_mousemove });  // Register event listener    
    }

    //--------------------------------------------------
    // Set environment for edit interest place status
    //--------------------------------------------------
    function setEnv4EdtIntPl(i) {
        if (context.stageNRouteProfileDisplayed) {
            if (context.editedStage === null && context.editedIntPl === null) {
                removeRouteMapNChartMarkers();
                
                removeRouteProfileControl();
            }
        }

        if (context.editedStage !== null)
            setStg4NonEdt(context.editedStage);     // Set layout and event listeners on currently edited stage

        if (context.editedIntPl !== null)
            setIntPl4NonEdt(context.editedIntPl);     // Set layout and event listeners on currently edited stage

        if (i === null) {
            //i = -1;
            interestPlaces.push(createNewEmptyIntPl());
            i = interestPlaces.length - 1;
            context.editedIntPl = i;
        }

        if (context.menuDisplayed)
            setMenu4EdtIntPl();     // Set menu for edit stage status

        setDocMap4EdtIntPl(i);    // Set document and map for edit interest place status

        setIntPl4Edt(i);   // Set interest place to be edited for edit status
    }

    //---------------------------------------
    // Set environment for edit stage status
    //---------------------------------------
    function setEnv4EdtStg(i) {
        if (context.stageNRouteProfileDisplayed) {
            if (context.editedStage === null && context.editedIntPl === null) {
                removeRouteMapNChartMarkers();
                
                removeRouteProfileControl();
            }
        }

        if (context.editedStage !== null)
            setStg4NonEdt(context.editedStage);     // Set layout and event listeners on currently edited stage

        if (context.editedIntPl !== null)
            setIntPl4NonEdt(context.editedIntPl);     // Set layout and event listeners on currently edited stage

        if (context.menuDisplayed)
            setMenu4EdtStg();     // Set menu for edit stage status

        // Add new empty stage to the route if arg is null
        if (i === null) {
            stages.push(createNewEmptyStage());
            i = stages.length - 1;
            context.editedStage = i;
        }

        setDocMap4EdtStg(i);    // Set document and map for edit stage status

        setStg4Edt(i);   // Set stage to be edited for edit status

        if (context.hideNonEdited) {
            stages.forEach((stage, j) => {
                if (j !== i) {
                    stage.sections.forEach((section) => {
                        section.polyline.remove();
                    });
                    stage.points.forEach((point) => {
                        point.marker.remove();
                    });
                    if (context.stageNRouteDataDisplayed && stage.infoPop)
                        stage.infoPop.remove();
                }
            });
        }
    }

    //-------------------------------------
    // Set environment for non edit status
    //-------------------------------------
    function setEnv4NonEdt() {
        if (context.editedStage !== null) {
            setStg4NonEdt(context.editedStage);     // Set layout and event listeners on currently edited stage
        }

        if (context.hideNonEdited) {
            stages.forEach((stage, i) => {
                stage.sections.forEach((section) => {
                    section.polyline.addTo(map);
                });
                stage.points.forEach((point) => {
                    point.marker.addTo(map);
                });
                if (context.stageNRouteDataDisplayed && stage.infoPop)
                    stage.infoPop.addTo(map);
            });
        }

        if (context.editedIntPl !== null)
            setIntPl4NonEdt(context.editedIntPl);     // Set layout and event listeners on currently edited stage

        if (context.menuDisplayed)
            setMenu4NonEdt();     // Set menu for non edit status

        if (context.stageNRouteProfileDisplayed)
            displayRouteProfile();

        setDocMap4NonEdt();     // Set document and map event listeners for non edit status
    }

    //----------------------------
    // Create geolocation control
    //----------------------------
    function setGeolocationControl() {
        if (context.geolocControl) context.geolocControl.remove();  // Remove previous geolocalizer control

        context.geolocControl = L.control({ position: 'topleft' });     // Create new geolocalizer control

        context.geolocControl.onAdd = function () {
            // Create wrapper (that will contain all objects)
            const wrapper = L.DomUtil.create('div', 'leaflet-bar geoloc-btn');
            wrapper.style.background = 'white'; wrapper.href = '#';
            wrapper.style.padding = '8px';
            wrapper.style.display = 'flex';
            wrapper.style.flexDirection = 'column';
            wrapper.style.gap = '8px';
            wrapper.style.minWidth = '150px';
            wrapper.style.maxWidth = '220px';

            // Prevent click propagation to map
            L.DomEvent.disableClickPropagation(wrapper);
            L.DomEvent.on(wrapper, 'click', L.DomEvent.stop);

            // Create title
            const title = L.DomUtil.create('div', 'menu-title', wrapper);
            title.textContent = context.language === 'EN' ? 'Where are you?' : 'Où êtes-vous ?';
            title.style.fontSize = '16px';
            title.style.fontWeight = 'bold';
            title.style.marginBottom = '4px';

            // Create row for hosting two buttons
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.alignItems = 'center';
            row.style.gap = '6px';
            row.style.justifyContent = 'space-between';
            row.style.width = '100%';

            // Create submit button
            const submitButton = document.createElement('button');
            submitButton.textContent = context.language === 'EN' ? 'Localize me!' : 'Localise-moi !';
            submitButton.style.width = '100px';
            submitButton.title = context.language === 'EN' ? 'Localize my position on the map' : 'Localiser ma position sur la carte';
            row.appendChild(submitButton);

            // Define submit handler (button)
            async function submitHandler() {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                    return;
                }

                if (navigator.geolocation) {
                    context.operationInProcess = true;

                    const oldCursor = map.getContainer().style.cursor;                
                    map.getContainer().style.cursor = 'progress';

                    if (context.editedStage !== null)
                        disableStagePointsDragging(stages[context.editedStage]);

                    context.zoomExtraParam = 15;
                    context.modeExtraParam = 'geoloc';
                    context.cursorExtraParam = oldCursor;
                    navigator.geolocation.getCurrentPosition(setGeolocPositionOnMap, handleGeolocationError);
                } else {
                    displayError(context.language === 'EN' ? "Geolocation is not supported by this browser." : "La géolocalisation n'est pas supportée par ce navigateur.");
                    return;
                }
            }
            submitButton.addEventListener('click', submitHandler);  // Associate submit handler with button

            // Create reset button
            const resetButton = document.createElement('button');
            resetButton.textContent = context.language === 'EN' ? 'Reset' : 'Réinitial.';
            resetButton.style.width = '70px';
            resetButton.title = context.language === 'EN' ? 'Remove my position from the map' : 'Retirer ma position de la carte';
            row.appendChild(resetButton);

            wrapper.appendChild(row);

            // Define reset handler (button or Escape)
            function resetHandler() {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                    return;
                }

                // Remove geolocation markers if any
                if (context.userLocationMarker) {    
                    map.removeLayer(context.userLocationMarker);
                    context.userLocationMarker = null;
                }
                if (context.userAccuracyCircle) {
                    map.removeLayer(context.userAccuracyCircle);
                    context.userAccuracyCircle = null;
                }
            }
            resetButton.addEventListener('click', resetHandler);    // Associate reset handler with reset button
                    
            return wrapper;
        };

        context.geolocControl.addTo(map);       // Add geolocation control to map
        
        const corner = map._controlCorners.topleft;     // Retrieve map corner
        const zoom = map.zoomControl._container;    // Retrieve map zoom control

        // Create a horizontal wrapper only once in order to add the geolocation control beside the zoom control
        let row2 = corner.querySelector('.leaflet-control-row');
        if (!row2) {
            row2 = L.DomUtil.create('div', 'leaflet-control-row', corner);
            row2.style.display = 'flex';
            row2.style.alignItems = 'flex-start';
            row2.style.gap = '4px';

            corner.insertBefore(row2, zoom);
            row2.appendChild(zoom);  // Add zoom control to row
        }

        row2.appendChild(context.geolocControl._container);  // Add geolocation control to row 
    }

    //----------------------------------
    // Set/change interest place name
    //----------------------------------
    function setIntPlName() {
        context.operationInProcess = true;

        disableIntPlDragging(interestPlaces[context.editedIntPl]);        

        // Create wrapper div
        const wrapper = document.createElement('div');
        wrapper.id = 'gpx-file-wrapper';
        wrapper.style.border = '1px solid #ccc';
        wrapper.style.padding = '8px';
        wrapper.style.marginTop = '8px';

        // Create label
        const label = document.createElement('span');
        label.textContent = context.language === 'EN' ? 'Enter interest place\'s name: ' : 'Entrer le nom du lieu d\'intérêt :';
        wrapper.appendChild(label);

        // Create file input
        const intPl = interestPlaces[context.editedIntPl];
        const input = document.createElement('input');
        input.type = 'text';
        input.style.marginLeft = '15px';
        input.size = 100;
        if (intPl.name) {
            input.value = intPl.name;
        } else {
            input.value = '';
        }
        wrapper.appendChild(input);

        // Add status span
        const status = document.createElement('span');
        status.style.marginLeft = '8px';
        wrapper.appendChild(status);

        // Create submit button
        const submitButton = document.createElement('button');
        submitButton.textContent = context.language === 'EN' ? 'Set' : 'Attribuer';
        submitButton.style.marginLeft = '8px';
        wrapper.appendChild(submitButton);

        // Process the entered name
        function applyName(name) {
            const beforeState = { name: intPl.name };
            const afterState = { name: name };
            execute(new SetIntPlName(intPl, context.editedIntPl, beforeState, afterState));

            status.textContent = context.language === 'EN' ? 'Name set' : 'Nom attribué';

            // Close the small UI:
            submitButton.removeEventListener('click', submitHandler);
            cancelButton.removeEventListener('click', cancelHandler);
            input.removeEventListener('keydown', keydownHandler);
            document.removeEventListener('keydown', escKeyHandler);
            wrapper.remove();
            
            enableIntPlDragging(interestPlaces[context.editedIntPl]);        

            context.operationInProcess = false;   // Stop blocking the other operations
        }

        // Submit handler (button or Enter)
        function submitHandler() {
            const value = input.value.trim();
            if (!value) {
                applyName(null);
            }
            applyName(value);
        }
        submitButton.addEventListener('click', submitHandler);

        // Keydown handler
        function keydownHandler(e) {
            if (e.key === 'Enter') {
                e.preventDefault();

                submitHandler();
            }
        }
        input.addEventListener('keydown', keydownHandler);
                    
        // Create auto fill button
        const autoFillButton = document.createElement('button');
        autoFillButton.textContent = context.language === 'EN' ? 'Auto fill' : 'Remplir auto.';
        autoFillButton.style.marginLeft = '8px';
        wrapper.appendChild(autoFillButton);

        // Get city name from coordinates
        async function getLocationName(latlng) {
            const name = await fetchPlaceWithNominatim(latlng);  // Retrieve city matching the coordinates using Nominatim
            if (name != null) 
                return name;
            else return '?';
        }

        // Auto fill handler
        async function autoFillHandler() {
            if (intPl.marker !== null) {
                map.getContainer().style.cursor = 'progress';

                input.value = await getLocationName(intPl.marker.getLatLng());    //Fill with start city and end city names

                map.getContainer().style.cursor = 'crosshair';
            }
        }
        autoFillButton.addEventListener('click', autoFillHandler);

        // Create cancel button
        const cancelButton = document.createElement('button');
        cancelButton.textContent = context.language === 'EN' ? 'Cancel' : 'Annuler';
        cancelButton.style.marginLeft = '8px';
        wrapper.appendChild(cancelButton);

        // Cancel handler
        function cancelHandler() {
            // Close the small UI:
            submitButton.removeEventListener('click', submitHandler);
            cancelButton.removeEventListener('click', cancelHandler);
            input.removeEventListener('keydown', keydownHandler);
            document.removeEventListener('keydown', escKeyHandler);
            wrapper.remove();
            
            enableIntPlDragging(interestPlaces[context.editedIntPl]);        

            context.operationInProcess = false;   // Stop blocking the other operations
        }
        cancelButton.addEventListener('click', cancelHandler);

        // Escape key handler just for this wrapper
        function escKeyHandler(e) {
            if ((e.key || '').toLowerCase() === 'escape') {
                L.DomEvent.stopPropagation(e);  // Do not propagate event to map and document

                // Remove handlers and wrapper
                submitButton.removeEventListener('click', submitHandler);
                cancelButton.removeEventListener('click', cancelHandler);
                input.removeEventListener('keydown', keydownHandler);
                document.removeEventListener('keydown', escKeyHandler);
                wrapper.remove();

                enableIntPlDragging(interestPlaces[context.editedIntPl]);        

                context.operationInProcess = false;   // Stop blocking the other operations
            }
        }
        document.addEventListener('keydown', escKeyHandler);
        
        // Finally, add the wrapper to the page
        document.body.appendChild(wrapper);

        // Focus after DOM insertion (and after current event loop)
        setTimeout(() => {
            input.focus();
        }, 0);
    }

    //-----------------------------------------------------------------------
    // Set interest place layout and event listeners for edit stage status
    //-----------------------------------------------------------------------
    function setIntPl4Edt(i) {
        if (interestPlaces[i] && interestPlaces[i].marker) {
            const intPl = interestPlaces[i];

            // Change interest place layout
            const newMarker = L.marker(intPl.marker.getLatLng(), { 
                icon: getInterestPlaceIcon(intPl.color, 'light'), 
                pane: 'markerEditPane', 
                draggable: true, 
                autoPan: false, 
                bubblingMouseEvents: true 
            }).addTo(map);    // Create marker to represent the point on the map

            intPl.marker.remove();
            intPl.marker = newMarker;

            // Delete event listeners on interest place
            if (intPl.evtList) {
                for (const { target, type, handler } of intPl.evtList) {
                    target.removeEventListener(type, handler);
                }
        
                intPl.evtList.splice(0);
            }

            // Set event listener on interest place for click
            function intPl_click(e) {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                    return;
                }

                if (context.suppressNextClick) {
                    context.suppressNextClick = false;
                    L.DomEvent.stopPropagation(e);      // Do not propagate to the map
                    L.DomEvent.preventDefault(e);
                    return;
                }
                
                if (context.clickTimeout) {     // Clear existing tieout if ny
                    clearTimeout(context.clickTimeout);
                    context.clickTimeout = null;
                }

                // Execute a timeout of 350 ms, to make sure it is a simple click and not a double click
                context.clickTimeout = setTimeout(() => {
                    context.clickTimeout = null;
                }, 350);
            }
            intPl.marker.addEventListener('click', intPl_click);    // Add event listener  to point
            intPl.evtList.push({ target: intPl.marker, type: 'click', handler: intPl_click });  // Register event listener    

            // Set event listener on interest place for double-click
            const intPl_dblclick = (function(intPlRef) {
                return async function(e) {
                    if (context.operationInProcess) {
                        displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                        
                        return;
                    }

                    context.operationInProcess = true;

                    L.DomEvent.stopPropagation(e);  // Do not propagate to map (stop zooming and bubbling)
                    L.DomEvent.preventDefault(e);
                    
                    // Stop the pending single-click
                    if (context.clickTimeout) {
                        clearTimeout(context.clickTimeout);
                        context.clickTimeout = null;
                    }

                    const iRef = interestPlaces.indexOf(intPl);  // Retrieve stage index
                    if (iRef === -1) {
                        context.operationInProcess = false;

                        return;
                    }

                    const latlng = intPlRef.marker.getLatLng();

                    const beforeState = { point: latlng, name: intPlRef.name, color: intPlRef.color };
                    const afterState = { };
                    execute(new DoubleClickIntPl2RemoveIt(intPlRef, iRef, beforeState, afterState));

                    context.operationInProcess = false;
                };
            })(intPl);
            intPl.marker.addEventListener('dblclick', intPl_dblclick);      // Add event listener to interest place
            intPl.evtList.push({ target: intPl.marker, type: 'dblclick', handler: intPl_dblclick });    // Register event listener

            // Set event listener on point for drag and drop
            const intPl_mousedown = (function(intPlRef) {
                return function(e) {
                    if (context.operationInProcess) {
                        displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                        
                        return;
                    }

                    context.operationInProcess = true;

                    map.dragging.disable(); // Prevent panning

                    const DRAG_THRESHOLD = 5;    // Minimal move detected: 5 pixels
                    let startPoint = map.mouseEventToContainerPoint(e);
                    let isDragging = false;
                    
                    const iRef = interestPlaces.indexOf(intPlRef);  // Retrieve stage index
                    if (iRef === -1) {
                        context.operationInProcess = false;

                        return;
                    }

                    const initMarkerLatlng = intPlRef.marker.getLatLng();   // Record initial point coordinates

                    const move = ev => {    // Event: mouse cursor moved
                        const p = map.mouseEventToContainerPoint(ev);
                        if (!isDragging && p.distanceTo(startPoint) < DRAG_THRESHOLD) {
                            return;     // Moved distance too small: still regarded as a click
                        }

                        if (!isDragging) {
                            isDragging = true;  // Register dragging in process
                            //context.suppressNextClick = true;

                            if (intPlRef.infoPop)
                                intPlRef.infoPop.remove();
                        
                            map.dragging.disable();
                        }

                        // Prevent event propagation to map
                        L.DomEvent.stopPropagation(ev);
                        L.DomEvent.preventDefault(ev);

                        // Assign new position to point
                        intPlRef.marker.setLatLng(ev.latlng);
                    };

                    const up = async ev => {    // Event: mouse button up
                        if (!isDragging) {
                            cleanupDrag();

                            context.operationInProcess = false;

                            return;
                        }

                        // Prevent event propagation to map
                        L.DomEvent.stopPropagation(ev);
                        L.DomEvent.preventDefault(ev);

                        let latlng = map.mouseEventToLatLng(ev);

                        const beforeState = { point: initMarkerLatlng };
                        const afterState = { point: latlng };
                        execute(new DragNDropIntPl2MoveIt(intPlRef, iRef, beforeState, afterState));

                        cleanupDrag();

                        context.operationInProcess = false;
                    };

                    // Use DOM events from the map container to ensure firing consistency
                    const moveHandler = ev => {
                        const latlng = map.mouseEventToLatLng(ev);
                        move({ latlng });
                    };
                    const upHandler = up;

                    // Function for cleaning up event listeners from document
                    const cleanupDrag = () => {
                        document.removeEventListener('mousemove', moveHandler);
                        document.removeEventListener('mouseup', upHandler);
                        map.dragging.enable();
                    };

                    // Add event listeners to document
                    document.addEventListener('mousemove', moveHandler);
                    document.addEventListener('mouseup', upHandler);
                };
            })(intPl);
            intPl.marker.addEventListener('mousedown', intPl_mousedown);    // Add event listener to interest place
            intPl.evtList.push({ target: intPl.marker, type: 'mousedown', handler: intPl_mousedown });    // Register event listener
        } 

        context.editedIntPl = i;
    }

    //-----------------------------------------------------------------------
    // Set interest place layout and event listeners for edit stage status
    //-----------------------------------------------------------------------
    function setIntPl4NonEdt(i) {
        if (i === null || i < 0 || i > interestPlaces.length - 1)
            return;
           
        const intPl = interestPlaces[i];

        if (intPl.marker) {
            const newMarker = L.marker(intPl.marker.getLatLng(), { 
                icon: getInterestPlaceIcon(intPl.color, 'deep'), 
                pane: 'markerEditPane', 
                draggable: false, 
                autoPan: false, 
                bubblingMouseEvents: true 
            }).addTo(map);    // Create marker to represent the point on the map

            intPl.marker.remove();

            intPl.marker = newMarker;

            // Delete event listeners on interest places
            for (const { target, type, handler } of intPl.evtList)
                target.removeEventListener(type, handler);
            intPl.evtList.splice(0);

            // Set event listener on interest place for click (does nothing, but needed to distinguish simple clicks from double-clicks)
            function intPl_click(e) {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                    return;
                }

                // Stop a pending single-click
                if (context.clickTimeout) {
                    clearTimeout(context.clickTimeout);
                    context.clickTimeout = null;
                }

                // Execute a timeout of 350 ms, to make sure it is a simple click and not a double click
                context.clickTimeout = setTimeout(() => {
                    context.clickTimeout = null;
                }, 350);
            };
            intPl.marker.addEventListener('click', intPl_click);  // Add event listener to the interest place
            intPl.evtList.push({ target: intPl.marker, type: 'click', handler: intPl_click });      // Register event listener

            // Set event listener on interest place for double-click
            const intPl_dblclick = (function(intPlRef) {
                return function(e) {
                    if (context.operationInProcess) {
                        displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                        
                        return;
                    }

                    context.operationInProcess = true;

                    // Retrieve stage number
                    let iRef = interestPlaces.indexOf(intPlRef);
                    if (iRef === -1) {
                        context.operationInProcess = false;

                        return;     // Interest place was removed; do nothing
                    }

                    // Stop a pending single-click
                    if (context.clickTimeout) {
                        clearTimeout(context.clickTimeout);
                        context.clickTimeout = null;
                    }

                    L.DomEvent.stopPropagation(e);  // Do not propagate event to map and document

                    if (context.editedStage !== null) 
                        quitEditStage();    // If a stage was being edited, set it to non edit status
                    else if (context.editedIntPl !== null) 
                        quitEditIntPl();    // If another interest place was being edited, set it to non edit status
                    
                    iRef = interestPlaces.indexOf(intPlRef);    // An interest place may have been removed preceding the current interest place

                    setEnv4EdtIntPl(iRef);    // Set the double clicked stage to edit status

                    context.operationInProcess = false;
                };   
            })(intPl);
            intPl.marker.addEventListener('dblclick', intPl_dblclick);  // Add event listener to the interest place
            intPl.evtList.push({ target: intPl.marker, type: 'dblclick', handler: intPl_dblclick });    // Register event listener
        } else {
            interestPlaces.splice(context.editedIntPl, 1);  // Remove empty interest place
        }

        if (context.editedIntPl === i)
            context.editedIntPl = null;
    }

    //--------------------------------
    // Create location finder control
    //--------------------------------
    function setLocationFinderControl() {
        if (context.locFinderControl) context.locFinderControl.remove();    // Remove previous location finder control

        for (const { target, type, handler } of docLocFindEvtList)  // Remove event listeners associated with the location finder control
            target.removeEventListener(type, handler);
        docLocFindEvtList.splice(0);  // Clear registered event listeners

        context.locFinderControl = L.control({ position: 'topleft' });  // Create new location finder control

        context.locFinderControl.onAdd = function () {      // Set content into location finder control
            // Create white box hosting the content
            const wrapper = L.DomUtil.create('div', 'leaflet-bar unified-control');
            wrapper.style.background = 'white';
            wrapper.style.padding = '8px';
            wrapper.style.display = 'flex';
            wrapper.style.flexDirection = 'column';
            wrapper.style.gap = '8px';
            wrapper.style.minWidth = '150px';
            wrapper.style.maxWidth = '220px';
            wrapper.style.maxHeight = '620px';
            wrapper.style.overflowY = 'auto';

            // Prevent map interaction
            L.DomEvent.disableClickPropagation(wrapper);

            // Create title
            const title = L.DomUtil.create('div', 'menu-title', wrapper);
            title.textContent = context.language === 'EN' ? 'Search location' : 'Recherchez un lieu';
            title.style.fontSize = '16px';
            title.style.fontWeight = 'bold';
            title.style.marginBottom = '4px';

            // Create row for hosting label and two buttons
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.alignItems = 'center';
            row.style.gap = '6px';
            row.style.justifyContent = 'space-between';
            row.style.width = '100%';

            // Create label
            const label = document.createElement('span');
            label.textContent = context.language === 'EN' ? 'Address (or coordinates):' : 'Adresse (ou coordonnées) :';
            row.appendChild(label);

            // Create submit button
            const submitButton = document.createElement('button');
            submitButton.textContent = context.language === 'EN' ? 'Search' : 'Chercher';
            submitButton.title = context.language === 'EN' ? 'Find the address (or coordinates)\nand show it on the map' : 'Trouver l\'adresse (ou les coordonnées)\net les montrer sur la carte';
            submitButton.style.width = '80px';
            row.appendChild(submitButton);

            // Create reset button
            const resetButton = document.createElement('button');
            resetButton.textContent = context.language === 'EN' ? 'Reset' : 'Réinitial.';
            resetButton.style.width = '75px';
            resetButton.title = context.language === 'EN' ? 'Remove found place from the map' : 'Retirer le lieu trouvé de la carte';
            row.appendChild(resetButton);

            // Add label and buttons to row and row to wrapper
            row.appendChild(label);
            row.appendChild(submitButton);
            row.appendChild(resetButton);
            wrapper.appendChild(row);

            // Create text input
            const input = document.createElement('input');
            input.type = 'text';
            input.size = 30;
            wrapper.appendChild(input);

            // Define reset handler (button or Escape)
            function resetHandler() {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                    return;
                }
                
                let container = wrapper.querySelector('#search-results');   // Search for the places found container (if any)
                if (container) 
                    container.remove(); // Remove the results
                input.value = '';   // Clear the input field
                if (context.exactMarker) 
                    context.exactMarker.remove();   // Remove the marker identifying a place found from the map
                if (context.foundMarker) 
                    context.foundMarker.remove();   // Remove the marker identifying a place found from the map
                if (context.foundPolygon) 
                    context.foundPolygon.remove();  // Remove the polygon identifying an area found from the map
                for (const { target, type, handler } of docLocFindEvtList)
                    target.removeEventListener(type, handler);  // Remove all event listeners associated with places found
                docLocFindEvtList.splice(0);  // Clear registered event listeners
            }
            resetButton.addEventListener('click', resetHandler);    // Associate reset handler with reset button
                    
            // Submit handler (button or Enter)
            async function submitHandler() {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                    return;
                }

                context.operationInProcess = true;
                
                const oldCursor = map.getContainer().style.cursor;
                map.getContainer().style.cursor = 'progress';

       			if (context.editedStage !== null)
                    disableStagePointsDragging(stages[context.editedStage]);
                
                for (const { target, type, handler } of docLocFindEvtList)  // Remove events listeners associated with places found
                    target.removeEventListener(type, handler);
                docLocFindEvtList.splice(0);  // Clear registered event listeners

                const value = input.value.trim();   // Retrieve content of input field (location address)
                let locs = [];
                if (value) {
                    // Check whether search value entered by user was geographic coordinates and process accordingly
                    const re1 = /^(\d{1,3}°\d{1,2}'\d{1,2}(\.\d{1,3})?"[NS]|-?\d{1,3}.\d+)$/;
                    const re2 = /^(\d{1,3}°\d{1,2}'\d{1,2}(\.\d{1,3})?"[EW]|-?\d{1,3}.\d+)$/;
                    
                    let exactLatlng = null;
                    const parts = value.split(',', 2);
                    if (parts.length > 1) {
                        const part0 = parts[0].trim();
                        const part1 = parts[1].trim();

                        if (re1.test(part0) && re2.test(part1))
                            exactLatlng = L.latLng(L.Util.formatNum(dmsToDecimal(part0)), L.Util.formatNum(dmsToDecimal(part1)));
                    }

                    [locs, msg] = await fetchCoordinatesWithNominatim(value, exactLatlng);  // Retrieve coordinates matching the location address using Nominatim

                    // Display search results
                    let container = wrapper.querySelector('#search-results');

                    if (!container) {
                        // Create results container if it does not exist
                        container = document.createElement('div');
                        container.id = 'search-results';
                        container.style.maxHeight = '600px';   // adjust as needed
                        container.style.overflowY = 'auto';
                        container.style.overflowX = 'hidden';
                        wrapper.appendChild(container);

                        // Disable event propagation
                        L.DomEvent.disableClickPropagation(container);
                        L.DomEvent.on(container, 'mousedown', L.DomEvent.stop);
                    } else {
                        // Clear results container it it exists
                        container.innerHTML = '';
                    }

                    const items = [];
                    let selectedIndex = -1;

                    // Iterate on location found by Nominatim
                    if (locs != null) {     // One or several locations found by Nominatim
                        locs.forEach((loc, index) => {
                            // Add the location name in the location finder control
                            const div = document.createElement('div');
                            div.className = 'location-item';
                            div.innerHTML = splitByLengthAtSpaces(loc[1], 30);
                            items.push({ div, loc });

                            if (index === 0) {      // First item is selected by default
                                selectItem(0);
                            }

                            L.DomEvent.on(div, 'click', (e) => {    // Define click event handler
                                if (context.operationInProcess) {
                                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                                    
                                    return;
                                }
                
                                L.DomEvent.stop(e);     // Stop map interaction

                                selectItem(index);  // Register the selected location item
                            });

                            container.appendChild(div);
                        });
                    } else {
                        if (context.exactMarker) 
                            context.exactMarker.remove();   // Remove the marker identifying a place found from the map
                        if (context.foundMarker) 
                            context.foundMarker.remove();   // Remove the marker identifying a place found from the map
                        if (context.foundPolygon) 
                            context.foundPolygon.remove();  // Remove the polygon identifying an area found from the map

                        if (exactLatlng) {   // No location found by Nominati, but query string is a valid coordinates pair
                            const featGroup = L.featureGroup().addTo(map);

                            context.exactMarker = L.circleMarker(exactLatlng, {
                                radius: 6, 
                                color: "darkblue",
                                weight: 2,
                                fillColor: "darkblue",
                                fillOpacity: 1,
                                interactive: false,
                            });

                            featGroup.addLayer(context.exactMarker);

                            map.fitBounds(featGroup.getBounds());
                        }

                        setTimeout(() => {
                            displayError(context.language === 'EN' ? 'Place not found: ' + msg : 'Lieu non trouvé : ' + msg);
                        }, 50);
                    }

                    if (context.editedStage !== null)
                        enableStagePointsDragging(stages[context.editedStage]);

                    map.getContainer().style.cursor = oldCursor;
                
                    context.operationInProcess = false;
                
                    // Escape, arrow down and arrow up keys handler just for this wrapper
                    function keydownDocHandler(e) {
                        if (context.operationInProcess) {
                            displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                            
                            return;
                        }
                
                        if ((e.key || '').toLowerCase() === 'escape') {
                            L.DomEvent.stop(e);     // Stop map interaction
                            
                            resetHandler();     // Clear results (locations found), input field and marker & polygon on the map
                        }

                        if (e.key === "ArrowDown" && items.length) {
                            L.DomEvent.stop(e);     // Stop map interaction

                            if (selectedIndex < items.length - 1)
                                selectItem(selectedIndex + 1);  // Register next item as selected
                        }

                        if (e.key === "ArrowUp" && items.length) {
                            L.DomEvent.stop(e);     // Stop map interaction

                            if (selectedIndex > 0)
                                selectItem(selectedIndex - 1);  // Register previous item as selected
                        }
                    }
                    document.addEventListener('keydown', keydownDocHandler);    // Associate event listener with document
                    docLocFindEvtList.push({ target: document, type: 'keydown', handler: keydownDocHandler });  // Register event listener                    
                    
                    // When a result (found location) is selected, register it and display its position on the map
                    function selectItem(index) {
                        context.operationInProcess = true;
                
                        if (selectedIndex != -1)
                            items[selectedIndex].div.classList.remove('selected');
    
                        selectedIndex = index;  // Register selected location

                        const { div, loc } = items[index];

                        div.classList.add('selected');
            
                        onLocationSelected(loc, exactLatlng);    // Display the selected location on the map

                        // Ensure visibility
                        div.scrollIntoView({
                            block: 'nearest',
                            behavior: 'smooth'
                        });

                        context.operationInProcess = false;
                    }

                    // Display the position of a location found on the map
                    function onLocationSelected(loc, exactLatlng) {
                        const [lat, lng] = loc[0];

                        const featGroup = L.featureGroup().addTo(map);

                        // If value searched is coordinates, add marker at these coordinates
                        if (context.exactMarker)
                            map.removeLayer(context.exactMarker);       // Remove marker for previous position (if any)
                        
                        if (exactLatlng) {

                            context.exactMarker = L.circleMarker(exactLatlng, {
                                radius: 6, 
                                color: "darkblue",
                                weight: 2,
                                fillColor: "darkblue",
                                fillOpacity: 1,
                                interactive: false,
                            });

                            featGroup.addLayer(context.exactMarker);
                        }

                        // Add marker for location found by Nominatim
                        if (context.foundMarker)
                            map.removeLayer(context.foundMarker);       // Remove marker for previous position (if any)

                        context.foundMarker = L.marker([lat, lng], {interactive: false});    // Add new marker at the location

                        featGroup.addLayer(context.foundMarker);

                        if (context.foundPolygon)
                            map.removeLayer(context.foundPolygon);      // Remove polygon for previous area (if any)

                        if (loc[2] != null) {       // Add new polygon around the location (if area information provided by Nominatim)
                            context.foundPolygon = L.geoJSON(loc[2], {
                                style: {
                                    color: 'blue', 
                                    weight: 2
                                },
                                interactive: false
                            });

                            featGroup.addLayer(context.foundPolygon);
                        }

                        map.fitBounds(featGroup.getBounds());
                    }

                    // Convert from degrees, minutes, seconds to decimal
                    function dmsToDecimal(dms) {
                        const regex = /(\d{1,3})°(\d{1,2})'(\d{1,2}(\.\d+)?)"([NSEW])/;
                        const m = dms.match(regex);
                        if (!m) 
                            return dms;

                        let deg = parseFloat(m[1]);
                        let min = parseFloat(m[2]);
                        let sec = parseFloat(m[3]);
                        let dir = m[4];

                        let dec = deg + min / 60 + sec / 3600;

                        if (dir === "S" || dir === "W") dec = -dec;

                        return dec;
                    }
                }
            }
            submitButton.addEventListener('click', submitHandler);  // Associate the submit handler with the submit button

            // Keydown handler (another way to submit the location search)
            function keydownInputHandler(e) {
                if (e.key === 'Escape' || e.key === 'ArrowDown' || e.key === 'ArrowUp')
                    return;     // do NOT stop propagation

                if (e.key.length === 1 ||      // 'a', 'h', '5', '.', etc.
                 e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab') {
                    e.stopPropagation();
                    return;
                }

                if (e.key === 'Enter') {
                    if (context.operationInProcess) {
                        displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                        
                        return;
                    }
                
                    L.DomEvent.stop(e);
                    submitHandler();
                    return;
                }
                
                e.stopPropagation();
                L.DomEvent.stop(e);
            }
            input.addEventListener('keydown', keydownInputHandler);
                    
            return wrapper;
        };

        context.locFinderControl.addTo(map);     // Add menu control to map

        // Split an address returned by Nominatim into 30 character lines
        function splitByLengthAtSpaces(str, maxLen = 30) {
            const words = str.split(' ');
            let lines = '';
            let current = '';

            for (const word of words) {
                // If adding the word would exceed the limit
                if ((current + ' ' + word).trim().length > maxLen) {
                    lines = lines.length > 0 ? lines.concat('<br>' + current) : lines.concat(current);
                    current = word;
                } else {
                    current = current ? current + ' ' + word : word;
                }
            }

            if (current) {
                    lines = lines.length > 0 ? lines.concat('<br>' + current) : lines.concat(current);
            }

            return lines;
        }
    }

    //-------------------------------------------
    // Set menu fpr edit interest place status
    //-------------------------------------------
    function setMenu4EdtIntPl() {
        if (context.menuControl) 
            context.menuControl.remove();    // Remove previous menu control

        context.menuControl = L.control({ position: 'topright' });    // Create new menu control

        context.menuControl.onAdd = function (map) {          // Set content into menu control     
            // Create white box hosting the menu
            const wrapper = L.DomUtil.create('div', 'leaflet-bar unified-control');
            wrapper.style.background = 'white';
            wrapper.style.padding = '8px';
            wrapper.style.display = 'flex';
            wrapper.style.flexDirection = 'column';
            wrapper.style.gap = '8px';
            wrapper.style.minWidth = '200px';
            wrapper.style.maxWidth = '350px';
            wrapper.style.width = '100%';

            // Prevent map interaction
            L.DomEvent.disableClickPropagation(wrapper);

            // Create header row
            const headerRow = L.DomUtil.create('div', 'menu-header', wrapper);
            headerRow.style.display = 'flex';
            headerRow.style.alignItems = 'center';
            headerRow.style.justifyContent = 'space-between';
            headerRow.style.marginBottom = '8px';

            // Create title
            const title = L.DomUtil.create('div', 'menu-title', headerRow);
            title.textContent = context.language === 'EN' ? 'Plot your route on the map' : 'Tracez votre itinéraire sur la carte';
            title.style.fontSize = '18px';
            title.style.fontWeight = 'bold';

            // Create help control
            headerRow.appendChild(createHelpControl());

            // Create map style contol
            wrapper.appendChild(createMapStyleControl(map));

            // Create router profile control
            wrapper.appendChild(createRouterProfileControl());

            // Create edit interest places buttons control
            const edtIntPlButtonsContainers = createEdtIntPlButtonsControl();
            wrapper.appendChild(edtIntPlButtonsContainers[0]);
            wrapper.appendChild(edtIntPlButtonsContainers[1]);

            // Create general buttons control
            const genButtonsContainers = createGenButtonsControl();
            wrapper.appendChild(genButtonsContainers[0]);
            wrapper.appendChild(genButtonsContainers[1]);

            // Create command list for edit stage control
            wrapper.appendChild(createCmdListEdtIntPlControl(wrapper));

            return wrapper;
        };

        context.menuControl.addTo(map);
    }

    //----------------------------------
    // Set menu fpr edit stage status
    //----------------------------------
    function setMenu4EdtStg() {
        if (context.menuControl) 
            context.menuControl.remove();    // Remove previous menu control

        context.menuControl = L.control({ position: 'topright' });    // Create new menu control

        context.menuControl.onAdd = function (map) {          // Set content into menu control     
            // Create white box hosting the menu
            const wrapper = L.DomUtil.create('div', 'leaflet-bar unified-control');
            wrapper.style.background = 'white';
            wrapper.style.padding = '8px';
            wrapper.style.display = 'flex';
            wrapper.style.flexDirection = 'column';
            wrapper.style.gap = '8px';
            wrapper.style.minWidth = '200px';
            wrapper.style.maxWidth = '350px';
            wrapper.style.width = '100%';

            // Prevent map interaction
            L.DomEvent.disableClickPropagation(wrapper);

            // Create header row
            const headerRow = L.DomUtil.create('div', 'menu-header', wrapper);
            headerRow.style.display = 'flex';
            headerRow.style.alignItems = 'center';
            headerRow.style.justifyContent = 'space-between';
            headerRow.style.marginBottom = '8px';

            // Create title
            const title = L.DomUtil.create('div', 'menu-title', headerRow);
            title.textContent = context.language === 'EN' ? 'Plot your route on the map' : 'Tracez votre itinéraire sur la carte';
            title.style.fontSize = '18px';
            title.style.fontWeight = 'bold';

            // Create help control
            headerRow.appendChild(createHelpControl());

            // Create map style contol
            wrapper.appendChild(createMapStyleControl(map));

            // Create router profile control
            wrapper.appendChild(createRouterProfileControl());

            // Create edit stage buttons control
            const edtStgButtonsContainers = createEdtStgButtonsControl();
            wrapper.appendChild(edtStgButtonsContainers[0]);
            wrapper.appendChild(edtStgButtonsContainers[1]);

            // Create general buttons control
            const genButtonsContainers = createGenButtonsControl();
            wrapper.appendChild(genButtonsContainers[0]);
            wrapper.appendChild(genButtonsContainers[1]);

            // Create command list for edit stage control
            wrapper.appendChild(createCmdListEdtStgControl(wrapper));

            return wrapper;
        };

        context.menuControl.addTo(map);
    }

    //--------------------------------
    // Set menu for non edit status
    //--------------------------------
    function setMenu4NonEdt() {
        if (context.menuControl)
            context.menuControl.remove();    // Remove previous menu control

        context.menuControl = L.control({ position: 'topright' });  // Create new menu control

        context.menuControl.onAdd = function (map) {      // Set content into menu control
            // Create white box hosting the menu
            const wrapper = L.DomUtil.create('div', 'leaflet-bar unified-control');
            wrapper.style.background = 'white';
            wrapper.style.padding = '8px';
            wrapper.style.display = 'flex';
            wrapper.style.flexDirection = 'column';
            wrapper.style.gap = '8px';
            wrapper.style.minWidth = '200px';
            wrapper.style.maxWidth = '350px';
            wrapper.style.width = '100%';
            
            // Prevent map interaction
            L.DomEvent.disableClickPropagation(wrapper);

            // Create header row
            const headerRow = L.DomUtil.create('div', 'menu-header', wrapper);
            headerRow.style.display = 'flex';
            headerRow.style.alignItems = 'center';
            headerRow.style.justifyContent = 'space-between';
            headerRow.style.marginBottom = '8px';

            // Create title
            const title = L.DomUtil.create('div', 'menu-title', headerRow);
            title.textContent = context.language === 'EN' ? 'Plot your route on the map' : 'Tracez votre itinéraire sur la carte';
            title.style.fontSize = '18px';
            title.style.fontWeight = 'bold';

            // Create help control
            headerRow.appendChild(createHelpControl());

            // Create map style control
            wrapper.appendChild(createMapStyleControl(map));

            // Create router profile control
            wrapper.appendChild(createRouterProfileControl());

            // Create general buttons control
            genButtonsContainers = createGenButtonsControl();
            wrapper.appendChild(genButtonsContainers[0]);
            wrapper.appendChild(genButtonsContainers[1]);

            // Create command list for non edit control
            wrapper.appendChild(createCmdListNonEdtControl(wrapper));

            return wrapper;
        };

        context.menuControl.addTo(map);     // Add menu control to map
    }

    //-----------------------------------
    // Set points for edit stage status
    //-----------------------------------
    function setPoints4Edit(i) {
        for (let j = 0; j < stages[i].points.length; j++) {
            setPoint4Edit(i, j);     // Set point layout and event listeners for edit stage status
        }
    }

    //-------------------------------------------------------------
    // Set point layout and event listeners for edit stage status
    //-------------------------------------------------------------
    function setPoint4Edit(i, j) {
        const stage = stages[i];
        const point = stage.points[j];

        // Delete event listeners on point
        if (point.evtList) {
            for (const { target, type, handler } of point.evtList) {
                target.removeEventListener(type, handler);
            }
    
            point.evtList.splice(0);
        }

        // Set point layout
        const latlng = point.marker.getLatLng();
        let newMarker = null;
        if (stage.points.length === 1) {
            if (point.marker.options.icon != getStageStartEndIcon('purple', stage.color, 'light')) {
                newMarker = L.marker(point.marker.getLatLng(), {          // Create marker to represent the point on the map
                    icon: getStageStartEndIcon('purple', stage.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
            }
        } else if (j === 0) {
            if (point.marker.options.icon != getStageStartIcon('green', stage.color, 'light')) {
                newMarker = L.marker(point.marker.getLatLng(), {          // Create marker to represent the point on the map
                    icon: getStageStartIcon('green', stage.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
            }
        } else if (j < stage.points.length - 1) {
            if (point.marker.options.icon != getCircleIcon(stage.color, 'light')) {
                newMarker = L.marker(point.marker.getLatLng(), {          // Create marker to represent the point on the map
                    icon: getCircleIcon(stage.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
            }
        } else {
            if (point.marker.options.icon != getStageEndIcon('red', stage.color, 'light')) {
                newMarker = L.marker(point.marker.getLatLng(), {          // Create marker to represent the point on the map
                    icon: getStageEndIcon('red', stage.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
            }
        }
        if (newMarker != null) {
            point.marker.remove();
            point.marker = newMarker;
        }
        if (context.hideNonEdited)
            point.marker.addTo(map);

        // Set event listener on point for click
        function point_click(e) {
            if (context.operationInProcess) {
                return;
            }

            if (context.suppressNextClick) {
                context.suppressNextClick = false;
                L.DomEvent.stopPropagation(e);      // Do not propagate to the map
                L.DomEvent.preventDefault(e);
                return;
            }
            
            if (context.clickTimeout) {     // Clear existing tieout if ny
                clearTimeout(context.clickTimeout);
                context.clickTimeout = null;
            }

            // Execute a timeout of 350 ms, to make sure it is a simple click and not a double click
            context.clickTimeout = setTimeout(() => {
                context.clickTimeout = null;
            }, 350);
        }
        point.marker.addEventListener('click', point_click);    // Add event listener  to point
        point.evtList.push({ target: point.marker, type: 'click', handler: point_click });  // Register event listener    

        // Set event listener on point for double-click
        const point_dblclick = (function(stageRef, pointRef) {
            return async function(e) {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                    return;
                }

                context.operationInProcess = true;

                L.DomEvent.stopPropagation(e);  // Do not propagate to map (stop zooming and bubbling)
                L.DomEvent.preventDefault(e);
                
                // Stop the pending single-click
                if (context.clickTimeout) {
                    clearTimeout(context.clickTimeout);
                    context.clickTimeout = null;
                }

                const iRef = stages.indexOf(stageRef);  // Retrieve stage index
                if (iRef === -1) {
                    context.operationInProcess = false;
                    
                    return;
                }
                const jRef = stageRef.points.indexOf(pointRef); // Retrieve point index
                if (jRef === -1) {
                    context.operationInProcess = false;
                    
                    return;
                }

                map.getContainer().style.cursor = 'progress';

                disableStagePointsDragging(stageRef);

                if (jRef > 0 && jRef < stageRef.points.length - 1) {     // Not the first nor le last point 
                    let latlngPrev0 = null;        // Initial position of previous point
                    let latlngPrev1 = null;         // New position of previous point
                    const latlng0 = pointRef.marker.getLatLng();
                    let latlngNext0 = null;        // Initial position of next point
                    let latlngNext1 = null;         // New position of next point
                    const calculatedPointsPrev0 = stageRef.sections[jRef - 1].polyline.getLatLngs();
                    const calculatedPointsNext0 = stageRef.sections[jRef].polyline.getLatLngs();
                    let calculatedPoints = null;
                    if (context.routerProfile != 'crow') {    // BRouter must be used
                        latlngPrev0 = stageRef.points[jRef - 1].marker.getLatLng();     // Regtrieve coordinates of point preceding the clicked point
                        latlngNext0 = stageRef.points[jRef + 1].marker.getLatLng();      // Regtrieve coordinates of point following the clicked point
                        let coordinates = [];
                        coordinates.push([latlngPrev0.lng, latlngPrev0.lat]);
                        coordinates.push([latlngNext0.lng, latlngNext0.lat]);
                        if (!context.routerProfile.startsWith('car'))
                            calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                        else
                            calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
                        if (!calculatedPoints) {   // When no route found
                            enableStagePointsDragging(stageRef);

                            map.getContainer().style.cursor = 'crosshair';
                            
                            context.operationInProcess = false;
                    
                            return;
                        }
                        calculatedPoints = improvePolyGeom(calculatedPoints);  // Simplify geometry of new section by removing part of the points
                               
                        // Check whether altitude was found for first point and find it if necessary
                        if (!calculatedPoints[0].alt)
                            calculatedPoints[0] = await fetchOpenMeteoElevation(calculatedPoints[0]);

                        // Check whether altitude was found for last point and find it if necessary
                        if (!calculatedPoints[calculatedPoints.length -1].alt)
                            calculatedPoints[calculatedPoints.length -1] = await fetchOpenMeteoElevation(calculatedPoints[calculatedPoints.length -1]);

                        let latlngPrev1 = calculatedPoints[0];     // Prepare to adjust previous point's and previous section's positions
                        if (latlngPrev0.lat.toFixed(4) === latlngPrev1.lat.toFixed(4) && latlngPrev0.lat.toFixed(4) === latlngPrev1.lat.toFixed(4)) {
                            latlngPrev0 = null;
                            latlngPrev1 = null;
                        } else {
                            if (!latlngPrev1.alt) {    // Find alt if missing
                                latlngPrev1 = await fetchOpenMeteoElevation(latlngPrev1);
                                calculatedPoints[0] = latlngPrev1;
                            }
                        }
         
                        let latlngNext1 = calculatedPoints[calculatedPoints.length - 1];   // Prepare to adjust next point's and next section's positions
                        if (latlngNext0.lat.toFixed(4) === latlngNext1.lat.toFixed(4) && latlngNext0.lat.toFixed(4) === latlngNext1.lat.toFixed(4)) {
                            latlngNext0 = null;
                            latlngNext1 = null;
                        } else {
                            if (!latlngNext1.alt) {
                                latlngNext1 = await fetchOpenMeteoElevation(latlngNext);
                                calculatedPoints[calculatedPoints.length - 1] = latlngNext1;
                            }
                        }
                    } else { 
                        calculatedPoints = [stageRef.points[jRef - 1].marker.getLatLng(), 
                            stageRef.points[jRef + 1].marker.getLatLng()];
                    }

                    const beforeState = { prevPoint: latlngPrev0, curPoint: latlng0, nextPoint: latlngNext0, prevSection: calculatedPointsPrev0, nextSection: calculatedPointsNext0 };
                    const afterState = { prevPoint: latlngPrev1, nextPoint: latlngNext1, newSection: calculatedPoints };
                    execute(new DoubleClickPoint2RemoveIt(stageRef, iRef, jRef, beforeState, afterState));
                } else if (jRef === 0 && stageRef.points.length > 1) {     // First point of several
                    const latlng0 = pointRef.marker.getLatLng();      // Regtrieve coordinates of point following the clicked point
                    const calculatedPointsNext0 = stageRef.sections[0].polyline.getLatLngs();

                    const beforeState = { prevPoint: null, curPoint: latlng0, nextPoint: null, prevSection: null, nextSection: calculatedPointsNext0 };
                    const afterState = { prevPoint: null, nextPoint: null, newSection: null };
                    execute(new DoubleClickPoint2RemoveIt(stageRef, iRef, jRef, beforeState, afterState));
                } else if (stageRef.points.length > 1) {       // Last point
                    const latlng0 = pointRef.marker.getLatLng();
                    const calculatedPointsPrev0 = stageRef.sections[jRef - 1].polyline.getLatLngs();

                    const beforeState = { prevPoint: null, curPoint: latlng0, nextPoint: null, prevSection: calculatedPointsPrev0, nextSection: null };
                    const afterState = { prevPoint: null, nextPoint: null, newSection: null };
                    execute(new DoubleClickPoint2RemoveIt(stageRef, iRef, jRef, beforeState, afterState));
                } else {    // First and only point
                    const latlng0 = pointRef.marker.getLatLng();

                    const beforeState = { prevPoint: null, curPoint: latlng0, nextPoint: null, prevSection: null, nextSection: null };
                    const afterState = { prevPoint: null, nextPoint: null, newSection: null };
                    execute(new DoubleClickPoint2RemoveIt(stageRef, iRef, jRef, beforeState, afterState));
                }

                if (context.editedStage !== null) {
                    enableStagePointsDragging(stageRef);

                    map.getContainer().style.cursor = 'crosshair';
                }

                context.operationInProcess = false;
            };
        })(stage, point);
        point.marker.addEventListener('dblclick', point_dblclick);      // Add event listener to point
        stage.points[j].evtList.push({ target: point.marker, type: 'dblclick', handler: point_dblclick });    // Register event listener
        
        // Set event listener on point for drag and drop
        const point_mousedown = (function(stageRef, pointRef) {
            return function(e) {
                if (context.operationInProcess) {
                    return;
                }

                context.operationInProcess = true;

                map.dragging.disable(); // Prevent panning

                const DRAG_THRESHOLD = 5;    // Minimal move detected: 5 pixels
                let startPoint = map.mouseEventToContainerPoint(e);
                let isDragging = false;
                
                const iRef = stages.indexOf(stageRef);  // Retrieve stage index
                if (iRef === -1) {
                    context.operationInProcess = false;

                    return;
                }
                const jRef = stageRef.points.indexOf(pointRef); // Retrieve point index
                if (jRef === -1) {
                    context.operationInProcess = false;

                    return;
                }

                const initMarkerLatlng = pointRef.marker.getLatLng();   // Record initial point coordinates
                // Record intial position of the preceding section
                let initPrevPolylineLatlngs = null;
                if (jRef > 0)
                    initPrevPolylineLatlngs = stageRef.sections[jRef - 1].polyline.getLatLngs(); 
                // Record intial position of the following section
                let initNextPolylineLatlngs = null; 
                if (jRef < stageRef.points.length - 1)
                    initNextPolylineLatlngs = stageRef.sections[jRef].polyline.getLatLngs(); 

                const move = ev => {    // Event: mouse cursor moved
                    const p = map.mouseEventToContainerPoint(ev);
                    if (!isDragging && p.distanceTo(startPoint) < DRAG_THRESHOLD) {
                        return;     // Moved distance too small: still regarded as a click
                    }

                    if (!isDragging) {
                        isDragging = true;  // Register dragging in process
                        //context.suppressNextClick = true;
                    
                        if (stageRef.infoPop)
                            stageRef.infoPop.remove();
                        
                        map.dragging.disable();
                    }

                    // Prevent event propagation to map
                    L.DomEvent.stopPropagation(ev);
                    L.DomEvent.preventDefault(ev);

                    // Assign new position to point
                    pointRef.marker.setLatLng(ev.latlng);
                    // Replace preceding section with straight dashed line
                    if (stageRef.sections && stageRef.sections[jRef - 1])
                        stageRef.sections[jRef - 1].polyline.setLatLngs(
                            [stage.points[jRef - 1].marker.getLatLng(), ev.latlng])
                            .setStyle({ dashArray: '5, 10' });
                    // Replace preceding section with straight dashed line
                    if (stageRef.sections && stageRef.sections[jRef]) 
                        stageRef.sections[jRef].polyline.setLatLngs([ev.latlng, 
                            stage.points[jRef + 1].marker.getLatLng()])
                            .setStyle({ dashArray: '5, 10' });

                    removeStageMapNChartMarkers();
                };

                const up = async ev => {    // Event: mouse button up
                    if (!isDragging) {
                        cleanupDrag();

                        context.operationInProcess = false;

                        return;
                    }

                    document.removeEventListener('mousemove', moveHandler);     // Prevent further dragging of the marker
                    document.removeEventListener('mouseup', upHandler);         // Prevent triggering additional mouse ups

                    map.getContainer().style.cursor = 'progress';

                    disableStagePointsDragging(stageRef);

                    // Prevent event propagation to map
                    L.DomEvent.stopPropagation(ev);
                    L.DomEvent.preventDefault(ev);

                    let latlng = map.mouseEventToLatLng(ev);

                    if (jRef > 0 && jRef < stageRef.points.length - 1) {     // Not the first nor le last point 
                        let calculatedPoints1 = null;
                        let calculatedPoints2 = null;
                        if (context.routerProfile != 'crow') {    // When BRouter used to find a route
                            const pointBeforeLatlng = stageRef.points[jRef - 1].marker.getLatLng();     // Retrieve coordinates of preceding point
                            const pointAfterLatlng = stageRef.points[jRef + 1].marker.getLatLng();      // Retrieve coordinates of following point
                            let coordinates = [];
                            coordinates.push([pointBeforeLatlng.lng, pointBeforeLatlng.lat]);
                            coordinates.push([latlng.lng, latlng.lat]);
                            coordinates.push([pointAfterLatlng.lng, pointAfterLatlng.lat]);
                            let calculatedPoints = null;
                            if (!context.routerProfile.startsWith('car'))
                                calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                            else
                                calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
                            if (!calculatedPoints) {    // When no route is found by BRouter
                                // Restore initial point and sections
                                pointRef.marker.setLatLng(initMarkerLatlng);
                                stageRef.sections[jRef - 1].polyline.setLatLngs(initPrevPolylineLatlngs)
                                    .setStyle({ dashArray: null });
                                stageRef.sections[jRef].polyline.setLatLngs(initNextPolylineLatlngs)
                                    .setStyle({ dashArray: null });
                                cleanupDrag();

                                enableStagePointsDragging(stageRef);

                                map.getContainer().style.cursor = 'crosshair';
                                
                                context.operationInProcess = false;

                                return;
                            }
                            // Find the section's point closest to the dragged point
                            const closestSegAndPt = findClosestSectionAndPoint(calculatedPoints, latlng);
                            const idx = closestSegAndPt.index;
                            let closestPt = closestSegAndPt.point;
                            
                            // Check whether altitude was found for new point and find it if necessary
                            if (!closestPt.alt)
                                closestPt = await fetchOpenMeteoElevation(closestPt);

                            // Prepare set of points to build section before the dragged point
                            calculatedPoints1 = improvePolyGeom(calculatedPoints.slice(0, idx + 1));    // Simplify the sections geometry by getting rid of part of the points
                            calculatedPoints1.push(closestPt);
                            // Prepare set of points to build section after the dragged point
                            calculatedPoints2 = improvePolyGeom(calculatedPoints.slice(idx + 1));   // Simplify the sections geometry by getting rid of part of the points
                            calculatedPoints2 = [closestPt].concat(calculatedPoints2);
                            latlng = closestPt;     // Replace the coordinates of the dragged point with those of the closest point
        
                            // Adjust previous point's and previous section's positions
                            if (!calculatedPoints1[0].alt)    // Find alt if missing
                                calculatedPoints1[0] = await fetchOpenMeteoElevation(calculatedPoints1[0]);
                            stageRef.points[jRef - 1].marker.setLatLng(calculatedPoints1[0]);
                            if (stageRef.sections[jRef - 2]) {
                                let latlngs = stageRef.sections[jRef - 2].polyline.getLatLngs()
                                latlngs[latlngs.length - 1] = calculatedPoints1[0];
                                stageRef.sections[jRef - 2].polyline.setLatLngs(latlngs);
                            }
                            // Adjust next point's and next section's positions
                            if (!calculatedPoints2[calculatedPoints2.length - 1].alt)    // Find alt if missing
                                calculatedPoints2[calculatedPoints2.length - 1] = await fetchOpenMeteoElevation(calculatedPoints2[calculatedPoints2.length - 1]);
                            stageRef.points[jRef + 1].marker.setLatLng(calculatedPoints2[calculatedPoints2.length - 1]);
                            if (stageRef.sections[jRef + 1]) {
                                let latlngs = stageRef.sections[jRef + 1].polyline.getLatLngs()
                                latlngs[0] = calculatedPoints2[calculatedPoints2.length - 1];
                                stageRef.sections[jRef + 1].polyline.setLatLngs(latlngs);
                            }
                        } else {    // When BRouter is not used
                            latlng = await fetchOpenMeteoElevation(latlng);
                            calculatedPoints1 = [stageRef.points[jRef - 1].marker.getLatLng(), latlng];     // Set of points to build the prededing section
                            calculatedPoints2 = [latlng, stageRef.points[jRef + 1].marker.getLatLng()];     // Set of points to build the following section
                        }

                        const beforeState = { point: initMarkerLatlng, prevSection: initPrevPolylineLatlngs, nextSection: initNextPolylineLatlngs, 
                            prevPoint: initPrevPolylineLatlngs[0], nextPoint: initNextPolylineLatlngs[initNextPolylineLatlngs.length - 1] };
                        const afterState = { point: latlng, prevSection: calculatedPoints1, nextSection: calculatedPoints2,
                            prevPoint: calculatedPoints1[0], nextPoint: calculatedPoints2[calculatedPoints2.length - 1] };
                        execute(new DragNDropPoint2MoveIt(stageRef, iRef, jRef, beforeState, afterState));
                    } else if (jRef === 0 && stageRef.points.length > 1) {     // First point of several
                        let calculatedPoints = null;
                        if (context.routerProfile != 'crow') {    // When BRouter is used to find a route
                            const pointAfterLatlng = stageRef.points[1].marker.getLatLng();     // Retrieve next point coordinates
                            let coordinates = [];
                            coordinates.push([latlng.lng, latlng.lat]);
                            coordinates.push([pointAfterLatlng.lng, pointAfterLatlng.lat]);
                            if (!context.routerProfile.startsWith('car'))
                                calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                            else
                                calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
                            if (!calculatedPoints) {    // When no route was found by BRouter
                                // Restore initial point and section
                                pointRef.marker.setLatLng(initMarkerLatlng);
                                stageRef.sections[0].polyline.setLatLngs(initNextPolylineLatlngs)
                                    .setStyle({ dashArray: null });
                                cleanupDrag();

                                enableStagePointsDragging(stageRef);
            
                                map.getContainer().style.cursor = 'crosshair';
                                
                                context.operationInProcess = false;

                                return;
                            }
                            calculatedPoints = improvePolyGeom(calculatedPoints);   // Simplify the sections geometry by getting rid of part of the points
                            latlng = calculatedPoints[0];
                            if (!latlng.alt)    // Find alt if missing
                                latlng = await fetchOpenMeteoElevation(latlng);
                            calculatedPoints[0] = latlng;

                            // Adjust next point's and next section's positions
                            let latlngx = calculatedPoints[calculatedPoints.length - 1];
                            if (!latlngx.alt)    // Find alt if missing
                                latlngx = await fetchOpenMeteoElevation(latlngx);
                            calculatedPoints[calculatedPoints.length - 1] = latlngx;    
                            stageRef.points[1].marker.setLatLng(latlngx);
                            if (stageRef.sections[1]) {
                                let latlngs = stageRef.sections[1].polyline.getLatLngs()
                                latlngs[0] = latlngx;
                                stageRef.sections[1].polyline.setLatLngs(latlngs);
                            }
                        } else {    // When BRouter is not used
                            latlng = await fetchOpenMeteoElevation(latlng);
                            calculatedPoints = [latlng, stageRef.points[1].marker.getLatLng()];
                        }

                        const beforeState = { point: initMarkerLatlng, prevSection: null, nextSection: initNextPolylineLatlngs, 
                            prevPoint: null, nextPoint: initNextPolylineLatlngs[initNextPolylineLatlngs.length - 1] };
                        const afterState = { point: latlng, prevSection: null, nextSection: calculatedPoints,
                            prevPoint: null, nextPoint: calculatedPoints[calculatedPoints.length - 1] };
                        execute(new DragNDropPoint2MoveIt(stageRef, iRef, jRef, beforeState, afterState));
                    } else if (stageRef.points.length > 1) {       // Last point or several
                        let calculatedPoints = null;
                        if (context.routerProfile != 'crow') {
                            const pointBeforeLatlng = stageRef.points[jRef - 1].marker.getLatLng(); // Retrieve preceding point
                            let coordinates = [];
                            coordinates.push([pointBeforeLatlng.lng, pointBeforeLatlng.lat]);
                            coordinates.push([latlng.lng, latlng.lat]);
                            if (!context.routerProfile.startsWith('car'))
                                calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                            else
                                calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
                            if (!calculatedPoints) {    // When no route is found by BRouter
                                // Restore initial section and point
                                pointRef.marker.setLatLng(initMarkerLatlng);
                                stageRef.sections[jRef - 1].polyline
                                    .setLatLngs(initPrevPolylineLatlngs)
                                    .setStyle({ dashArray: null });
                                cleanupDrag();

                                enableStagePointsDragging(stageRef);

                                map.getContainer().style.cursor = 'crosshair';
                                
                                context.operationInProcess = false;

                                return;
                            }
                            calculatedPoints = improvePolyGeom(calculatedPoints);   // Simplify the sections geometry by getting rid of part of the points
                            latlng = calculatedPoints[calculatedPoints.length - 1];
                            if (!latlng.alt) {    // Find alt if missing
                                latlng = await fetchOpenMeteoElevation(latlng);
                                calculatedPoints[calculatedPoints.length - 1] = latlng;
                            }

                            // Adjust previous point's and previous section's positions
                            let latlng0 = calculatedPoints[0];
                            if (!latlng0.alt) {   // Find alt if missing
                                latlng0 = await fetchOpenMeteoElevation(latlng0);
                                calculatedPoints[0] = latlng0;
                            }
                            stageRef.points[jRef - 1].marker.setLatLng(latlng0);
                            if (stageRef.sections[jRef - 2]) {
                                let latlngs = stageRef.sections[jRef - 2].polyline.getLatLngs()
                                latlngs.pop();
                                latlngs.push(latlng0);
                                stageRef.sections[jRef - 2].polyline.setLatLngs(latlngs);
                            }
                        } else {    // When BRouter is not used
                            latlng = await fetchOpenMeteoElevation(latlng);
                            calculatedPoints = [stageRef.points[jRef - 1].marker.getLatLng(), latlng];
                        }

                        const beforeState = { point: initMarkerLatlng, prevSection: initPrevPolylineLatlngs, nextSection: null, 
                            prevPoint: initPrevPolylineLatlngs[0], nextPoint: null };
                        const afterState = { point: latlng, prevSection: calculatedPoints, nextSection: null,
                            prevPoint: calculatedPoints[0], nextPoint: null };
                        execute(new DragNDropPoint2MoveIt(stageRef, iRef, jRef, beforeState, afterState));
                    } else {    // First and only point
                        if (context.routerProfile != 'crow') {    // When BRouter used to find a route
                            let coordinates = [];
                            coordinates.push([latlng.lng, latlng.lat]);
                            coordinates.push([latlng.lng, latlng.lat]);
                            let calculatedPoints = null;
                            if (!context.routerProfile.startsWith('car'))
                                calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                            else
                                calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
                            if (!calculatedPoints) {    // When no route was found
                                // Restore initial point
                                pointRef.marker.setLatLng(initMarkerLatlng);
                                cleanupDrag();

                                enableStagePointsDragging(stageRef);
                        
                                map.getContainer().style.cursor = 'crosshair';
                                
                                context.operationInProcess = false;

                                return;
                            }

                            latlng = calculatedPoints[0];     // Update point's position

                            // Check whether altitude was found for first point and find it if necessary
                            if (!latlng.alt)
                                latlng = await fetchOpenMeteoElevation(latlng);
                        } else
                            latlng = await fetchOpenMeteoElevation(latlng);

                        const beforeState = { point: initMarkerLatlng, prevSection: null, nextSection: null, prevPoint: null, nextPoint: null };
                        const afterState = { point: latlng, prevSection: null, nextSection: null, prevPoint: null, nextPoint: null };
                        execute(new DragNDropPoint2MoveIt(stageRef, iRef, jRef, beforeState, afterState));
                    }

                    cleanupDrag();
                    
                    enableStagePointsDragging(stageRef);
                    
                    map.getContainer().style.cursor = 'crosshair';
                    
                    context.operationInProcess = false;
                };

                // Use DOM events from the map container to ensure firing consistency
                const moveHandler = ev => {
                    const latlng = map.mouseEventToLatLng(ev);
                    move({ latlng });
                };
                const upHandler = up;

                // Function for cleaning up event listeners from document
                const cleanupDrag = () => {
                    document.removeEventListener('mousemove', moveHandler);
                    document.removeEventListener('mouseup', upHandler);
                    map.dragging.enable();
                };

                // Add event listeners to document
                document.addEventListener('mousemove', moveHandler);
                document.addEventListener('mouseup', upHandler);
            };
        })(stage, point);
        point.marker.addEventListener('mousedown', point_mousedown);    // Add event listener to point
        stage.points[j].evtList.push({ target: point.marker, type: 'mousedown', handler: point_mousedown });    // Register event listener
    }

    //------------------------------
    // Set sections for edit stage 
    //------------------------------
    function setSections4Edit(i) {
        for (let j = 0; j < stages[i].sections.length; j++) {
            setSection4Edit(i, j);  // Set section's layout and event listeners for edit status
        }
    }

    //--------------------------------------------------------------
    // Set section layout and event listeners for edit stage status
    //---------------------------------------------------------------
    function setSection4Edit(i, j) {
        const stage = stages[i];
        const section = stage.sections[j];

        // Bring to the front
        section.polyline.bringToFront();

        // Set section's layout
        section.polyline.setStyle({ color: colors[stage.color].light, weight: routeWeights.editRoute, opacity: 1, fillOpacity: 0 });
        if (context.hideNonEdited)
            section.polyline.addTo(map);

        // Delete event listeners on section
        for (const { target, type, handler } of section.evtList)    // Remove event listeners
            target.removeEventListener(type, handler);  
        section.evtList.splice(0);  // Clear event listener list

        // Set event listener on section for click
        function section_click(e) {
            if (context.operationInProcess) {
                return;
            }

            // If a double-click is coming, cancel this click
            if (context.clickTimeout) {
                clearTimeout(context.clickTimeout);
                context.clickTimeout = null;
            }

            // Do nothing when simple click
            clickTimeout = setTimeout(() => {
                context.clickTimeout = null;
            }, 350);
        };
        section.polyline.addEventListener('click', section_click);  // Add event listener to map
        section.evtList.push({ target: section.polyline, type: 'click', handler: section_click });    // Register event listener

        // Set event listener on section for double-click
        const section_dblclick = (function(stageRef, sectionRef) {
            return async function(e) {
                if (context.operationInProcess) {
                    displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                    
                    return;
                }

                context.operationInProcess = true;
                
                const iRef = stages.indexOf(stageRef);  // Retrieve stage index
                if (iRef === -1) {
                    context.operationInProcess = false;

                    return;
                }
                const jRef = stageRef.sections.indexOf(sectionRef); // Retrieve section index
                if (jRef === -1) {
                    context.operationInProcess = false;

                    return;
                }

                // Stop the pending single-click
                if (context.clickTimeout) {
                    clearTimeout(context.clickTimeout);
                    context.clickTimeout = null;
                }
    
                L.DomEvent.stopPropagation(e);  // Prevent map click from firing

                const eLatLng = e.latlng;   // Retrieve clicked coordinates
                const latlngs = sectionRef.polyline.getLatLngs();   // Retrieve section points
                let {index: idx, point: latlng} = findClosestSectionAndPoint(latlngs, e.latlng);  // Find section point closest to the clicked point

                if (idx < 0) {
                    context.operationInProcess = false;

                    return;     // When closest point was not found
                }

                if (!latlng.alt)
                    latlng = await fetchOpenMeteoElevation(latlng);

                const beforeState = { sectionPoints: latlngs };
                const afterState = { prevPointIdx: idx, newPoint: latlng };
                execute(new DoubleClickSection2InsertPoint(stageRef, iRef, jRef, beforeState, afterState));

                context.operationInProcess = false;
            };
        })(stage, section);
        section.polyline.addEventListener('dblclick', section_dblclick);    // Add event listner to section
        section.evtList.push({ target: section.polyline, type: 'dblclick', handler: section_dblclick });   // Register event listener 

        // Set event listener on section for drag and drop
        const section_mousedown = (function(stageRef, sectionRef) {
            return function(e) {
                if (context.operationInProcess) {
                    return;
                }

                context.operationInProcess = true;

                map.dragging.disable(); // Prevent map panning

                const DRAG_THRESHOLD = 5;   // Minimal move detected: 5 pixels
                let startPoint = map.mouseEventToContainerPoint(e);
                let isDragging = false;
                let firstDrag = true;
                
                const iRef = stages.indexOf(stageRef);  // Retrieve stage index
                if (iRef === -1) {
                    context.operationInProcess = false;

                    return;
                }
                const jRef = stageRef.sections.indexOf(sectionRef);     // Retrieve section index
                if (jRef === -1) {
                    context.operationInProcess = false;
                    
                    return;
                }

                let prevPoint0 = null;
                let nextPoint0 = null;
                const calculatedPoints0 = sectionRef.polyline.getLatLngs();   // Save initial section's points
                if (context.routerProfile != 'crow') {
                    prevPoint0 = calculatedPoints0[0];
                    nextPoint0 = calculatedPoints0[calculatedPoints0.length - 1];
                }

                const move = ev => {    // Event: mouse cursor moved
                    const p = map.mouseEventToContainerPoint(ev);
                    if (!isDragging && p.distanceTo(startPoint) < DRAG_THRESHOLD) {
                        return;     // Move is too small
                    }

                    if (!isDragging) {
                        isDragging = true;  // Register dragging in process
                        //context.suppressNextClick = true;
                    
                        if (stageRef.infoPop)
                            stageRef.infoPop.remove();
                        
                        map.dragging.disable();
                    }

                    // Prevent event propagation to map
                    L.DomEvent.stopPropagation(e);
                    L.DomEvent.preventDefault(e);

                    if (firstDrag) {
                        const latlngs = sectionRef.polyline.getLatLngs();
                        // Replace section's polyline with a straignt dashed polyline from the section's origin to the mouse cursor's position
                        sectionRef.polyline.setLatLngs([latlngs[0], ev.latlng])
                            .setStyle({ dashArray: '5, 10' });
                        // Insert a new section with a straight dashed polyline from the mouse cursor's position to the section's end
                        const newPolyline = L.polyline([ev.latlng, latlngs[latlngs.length - 1]])
                            .setStyle({ color: colors[stage.color].light, dashArray: '5, 10' })
                            .addTo(map);
                        stageRef.sections.splice(jRef + 1, 0, {polyline: newPolyline, evtList: []});
                        
                        firstDrag = false;
                    } else {
                        // Update the section preceding the mouse cursor's position
                        const latlngs = sectionRef.polyline.getLatLngs();
                        sectionRef.polyline.setLatLngs([latlngs[0], ev.latlng])
                            .setStyle({ dashArray: '5, 10' });
                        // Update the section following the mouse cursor's position
                        const nextLatlngs = stageRef.sections[jRef + 1].polyline.getLatLngs();
                        stageRef.sections[jRef + 1].polyline.setLatLngs([ev.latlng, nextLatlngs[nextLatlngs.length - 1]]);
                    }

                    removeStageMapNChartMarkers();
                };

                const up = async ev => {    // Event: mouse button up
                    if (!isDragging) {  // Ignore if no dragging is in process
                        cleanupDrag();

                        enableStagePointsDragging(stageRef);

                        context.operationInProcess = false;

                        return;
                    }

                    document.removeEventListener('mousemove', moveHandler);     // Prevent further dragging of the marker
                    document.removeEventListener('mouseup', upHandler);         // Prevent triggering additional mouse ups

                    map.getContainer().style.cursor = 'progress';

                    disableStagePointsDragging(stageRef);

                    // Prevent event propagation to map
                    L.DomEvent.stopPropagation(e);
                    L.DomEvent.preventDefault(e);

                    let latlng = map.mouseEventToLatLng(ev);

                    let calculatedPoints1 = null;
                    let calculatedPoints2 = null;
                    let prevPoint1 = null;
                    let nextPoint1 = null;
                    if (context.routerProfile != 'crow') {    // When BRouter used
                        const pointBeforeLatlng = stageRef.points[jRef].marker.getLatLng();     // Retrieve preceding point's coordinates
                        const pointAfterLatlng = stageRef.points[jRef + 1].marker.getLatLng();  // Retrieve next point's coordinates
                        // Prepare request to BRouter with prceding point's, current cursor point's and next point's coordinates
                        let coordinates = [];
                        coordinates.push([pointBeforeLatlng.lng, pointBeforeLatlng.lat]);
                        coordinates.push([latlng.lng, latlng.lat]);
                        coordinates.push([pointAfterLatlng.lng, pointAfterLatlng.lat]);
                        let calculatedPoints = null;
                        if (!context.routerProfile.startsWith('car'))
                            calculatedPoints = await fetchBRouterRoute(coordinates);    // Find route to new point with BRouter
                        else
                            calculatedPoints = await fetchValhallaRoute(coordinates);    // Find route to new point with Valhalla
                        if (!calculatedPoints) {    // When no route found by BRouter, restore initial section
                            //displayError(context.language === 'EN' ? "Failed to find a path to this location" : "Aucun chemin trouvé pour ce lieu");
                            sectionRef.polyline.setLatLngs(calculatedPoints0)
                                .setStyle({ dashArray: null });
                            stageRef.sections[jRef + 1].polyline.remove();
                            stageRef.sections.splice(jRef + 1, 1);
                            cleanupDrag();

                            enableStagePointsDragging(stageRef);

                            map.getContainer().style.cursor = 'crosshair';

                            context.operationInProcess = false;

                            return;
                        }
                        // Find closest point (from the cursor's position) in the route returned by BRouter
                        const closestSegAndPt = findClosestSectionAndPoint(calculatedPoints, latlng);
                        const idx = closestSegAndPt.index;
                        let closestPt = closestSegAndPt.point;
                        if (!closestPt.alt)    // Find alt if missing
                            closestPt = await fetchOpenMeteoElevation(closestPt);

                        // Prepare set of points before the cursor's position (and finishing with it)
                        calculatedPoints1 = improvePolyGeom(calculatedPoints.slice(0, idx + 1));    // Get rid of part of the points (not to handle too many data)
                        calculatedPoints1.push(closestPt);
                        if (!calculatedPoints1[0].alt)
                            calculatedPoints1[0] = await fetchOpenMeteoElevation(calculatedPoints1[0]);

                        // Prepare set of points after the cursor's position (and starting with it)
                        calculatedPoints2 = improvePolyGeom(calculatedPoints.slice(idx + 1));    // Get rid of part of the points (not to handle too many data)
                        calculatedPoints2 = [closestPt].concat(calculatedPoints2);
                        if (!calculatedPoints2[calculatedPoints2.length - 1].alt)
                            calculatedPoints2[calculatedPoints2.length - 1] = await fetchOpenMeteoElevation(calculatedPoints2[calculatedPoints2.length - 1]);
                        latlng = closestPt;

                        // Prepare first point ajustment if needed
                        prevPoint1 = calculatedPoints1[0];
                        if (prevPoint0.lat.toFixed(4) === prevPoint1.lat.toFixed(4) && prevPoint0.lat.toFixed(4) === prevPoint1.lat.toFixed(4)) {
                            prevPoint0 = null;
                            prevPoint1 = null;
                        } else {
                            if (!prevPoint1.alt) {   // Find alt if missing
                                prevPoint1 = await fetchOpenMeteoElevation(prevPoint1);
                                calculatedPoints1[0] = prevPoint1;
                            }
                        }

                        // Prepare last point ajustment if needed
                        nextPoint1 = calculatedPoints2[calculatedPoints2.length - 1];
                        if (nextPoint0.lat.toFixed(4) === nextPoint1.lat.toFixed(4) && nextPoint0.lat.toFixed(4) === nextPoint1.lat.toFixed(4)) {
                            nextPoint0 = null;
                            nextPoint1 = null;
                        } else {
                            if (!nextPoint1.alt) {   // Find alt if missing
                                nextPoint1 = await fetchOpenMeteoElevation(nextPoint1);
                                calculatedPoints2[calculatedPoints2.length - 1] = nextPoint1;
                            }
                        } 
                    } else {    // When BRouter not used, prepare set of points
                        latlng = await fetchOpenMeteoElevation(latlng);
                        calculatedPoints1 = [stageRef.points[jRef].marker.getLatLng(), latlng];
                        calculatedPoints2 = [latlng, stageRef.points[jRef + 1].marker.getLatLng()];
                    }

                    // Remove section added when dragging
                    stageRef.sections[jRef + 1].polyline.remove();
                    stageRef.sections.splice(jRef + 1, 1);
                        
                    const beforeState = { section: calculatedPoints0, 
                        prevPoint: prevPoint0, nextPoint: nextPoint0 };
                    const afterState = { point: latlng, prevSection: calculatedPoints1, nextSection: calculatedPoints2,
                        prevPoint: prevPoint1, nextPoint: nextPoint1 };
                    execute(new DragNDropSection2BreakIt(stageRef, iRef, jRef, beforeState, afterState));

                    cleanupDrag();

                    enableStagePointsDragging(stageRef);
                    
                    map.getContainer().style.cursor = 'crosshair';

                    context.operationInProcess = false;
                };

                // Use DOM events from the map container to ensure firing consistency
                const moveHandler = ev => {
                    const latlng = map.mouseEventToLatLng(ev);
                    move({ latlng });
                };
                const upHandler = up;

                // Function for cleaning up event listeners from document
                const cleanupDrag = () => {
                    document.removeEventListener('mousemove', moveHandler);
                    document.removeEventListener('mouseup', upHandler);
                    map.dragging.enable();
                };

                // Add event listeners to document
                document.addEventListener('mousemove', moveHandler);
                document.addEventListener('mouseup', upHandler);
            };
        })(stage, section);
        section.polyline.addEventListener('mousedown', section_mousedown);  // Add event listener to section
        section.evtList.push({ target: section.polyline, type: 'mousedown', handler: section_mousedown });  // Register event listener
    }

    //-----------------------
    // Set/change stage name
    //-----------------------
    function setStgName() {
        context.operationInProcess = true;

        disableStagePointsDragging(stages[context.editedStage]);

        // Create wrapper div
        const wrapper = document.createElement('div');
        wrapper.id = 'gpx-file-wrapper';
        wrapper.style.border = '1px solid #ccc';
        wrapper.style.padding = '8px';
        wrapper.style.marginTop = '8px';

        // Create label
        const label = document.createElement('span');
        label.textContent = context.language === 'EN' ? 'Enter stage\'s name: ' : 'Entrer le nom de l\'étape :';
        wrapper.appendChild(label);

        // Create file input
        const stage = stages[context.editedStage];
        const input = document.createElement('input');
        input.type = 'text';
        input.style.marginLeft = '15px';
        input.size = 100;
        if (stage.name) {
            input.value = stage.name;
        } else {
            input.value = '';
        }
        wrapper.appendChild(input);

        // Add status span
        const status = document.createElement('span');
        status.style.marginLeft = '8px';
        wrapper.appendChild(status);

        // Create submit button
        const submitButton = document.createElement('button');
        submitButton.textContent = context.language === 'EN' ? 'Set' : 'Attribuer';
        submitButton.style.marginLeft = '8px';
        wrapper.appendChild(submitButton);

        // Process the entered name
        function applyName(name) {
            const beforeState = { name: stage.name };
            const afterState = { name: name };
            execute(new SetStageName(stage, context.editedStage, beforeState, afterState));

            status.textContent = context.language === 'EN' ? 'Name set' : 'Nom attribué';

            // Close the small UI:
            submitButton.removeEventListener('click', submitHandler);
            cancelButton.removeEventListener('click', cancelHandler);
            input.removeEventListener('keydown', keydownHandler);
            document.removeEventListener('keydown', escKeyHandler);
            wrapper.remove();
            
            enableStagePointsDragging(stages[context.editedStage]);

            context.operationInProcess = false;   // Stop blocking the other operations
        }

        // Submit handler (button or Enter)
        function submitHandler() {
            const value = input.value.trim();
            if (!value) {
                applyName(null);
            }
            applyName(value);
        }
        submitButton.addEventListener('click', submitHandler);

        // Keydown handler
        function keydownHandler(e) {
            if (e.key === 'Enter') {
                e.preventDefault();

                submitHandler();
            }
        }
        input.addEventListener('keydown', keydownHandler);
                    
        // Create auto fill button
        const autoFillButton = document.createElement('button');
        autoFillButton.textContent = context.language === 'EN' ? 'Auto fill' : 'Remplir auto.';
        autoFillButton.style.marginLeft = '8px';
        wrapper.appendChild(autoFillButton);

        // Get city name from coordinates
        async function getLocationCityName(latlng) {
            const name = await fetchCityWithNominatim(latlng);  // Retrieve city matching the coordinates using Nominatim
            if (name != null) 
                return name;
            else 
                return '?';
        }

        // Auto fill handler
        async function autoFillHandler() {
            map.getContainer().style.cursor = 'progress';

            disableStagePointsDragging(stage);

            if (stage.points.length > 1)
                input.value = await getLocationCityName(stage.points[0].marker.getLatLng()) + ' - ' + 
                    await getLocationCityName(stage.points[stage.points.length - 1].marker.getLatLng());    //Fill with start city and end city names
            else if (stage.points.length > 0) 
                input.value = await getLocationCityName(stage.points[0].marker.getLatLng());    // Fill with city name

            enableStagePointsDragging(stage);

            map.getContainer().style.cursor = 'crosshair';
        }
        autoFillButton.addEventListener('click', autoFillHandler);

        // Create cancel button
        const cancelButton = document.createElement('button');
        cancelButton.textContent = context.language === 'EN' ? 'Cancel' : 'Annuler';
        cancelButton.style.marginLeft = '8px';
        wrapper.appendChild(cancelButton);

        // Cancel handler
        function cancelHandler() {
            // Close the small UI:
            submitButton.removeEventListener('click', submitHandler);
            cancelButton.removeEventListener('click', cancelHandler);
            input.removeEventListener('keydown', keydownHandler);
            document.removeEventListener('keydown', escKeyHandler);
            wrapper.remove();
            
            enableStagePointsDragging(stages[context.editedStage]);

            context.operationInProcess = false;   // Stop blocking the other operations
        }
        cancelButton.addEventListener('click', cancelHandler);

        // Escape key handler just for this wrapper
        function escKeyHandler(e) {
            if ((e.key || '').toLowerCase() === 'escape') {
                L.DomEvent.stopPropagation(e);  // Do not propagate event to map and document

                // Remove handlers and wrapper
                submitButton.removeEventListener('click', submitHandler);
                cancelButton.removeEventListener('click', cancelHandler);
                input.removeEventListener('keydown', keydownHandler);
                document.removeEventListener('keydown', escKeyHandler);
                wrapper.remove();

                enableStagePointsDragging(stages[context.editedStage]);
                
                context.operationInProcess = false;   // Stop blocking the other operations
            }
        }
        document.addEventListener('keydown', escKeyHandler);
        
        // Finally, add the wrapper to the page
        document.body.appendChild(wrapper);

        // Focus after DOM insertion (and after current event loop)
        setTimeout(() => {
            input.focus();
        }, 0);
    }

    //------------------------------------------------------------
    // Set stage layout and event listeners for edit stage status
    //------------------------------------------------------------
    function setStg4Edt(i) {
        if (stages[i] && stages[i].sections)
            setSections4Edit(i);    // Set sections' layout and event listeners for edit status

        if (stages[i] && stages[i].points)
            setPoints4Edit(i);      // Set points' layout and event listeners for edit status

        if (stages[i] && stages[i].points.length > 0) {
            // Update stage information to be displayed in popup and show it (if selected)
            updateStageDataNProfile(stages[i], true);
        }

        if (context.stageNRouteProfileDisplayed)
            displayStageProfile(stages[i]);
        else {
            removeStageProfileControl();

            removeStageMapNChartMarkers();
        }

        context.editedStage = i;
    }

    //------------------------------------------------
    // Set previously edited stage to non edit status
    //------------------------------------------------
    function setStg4NonEdt(i) {
        if (i === null || i < 0 || i > stages.length - 1)
            return;
           
        const stage = stages[i];

        if (stage.points.length > 0) {      // When the stage is not empty
            const shade = colors[stage.color].deep;

            // Process the sections
            for (let j = 0; j < stage.sections.length; j++) {
                const section = stage.sections[j];
                
                section.polyline.setStyle({ color: shade, weight: routeWeights.neRoute, opacity: 1, fillOpacity: 0 });   // Set layout
                if (context.hideNonEdited && context.editedStage !== null)
                    section.polyline.remove();
        
                // Delete event listeners on section
                for (const { target, type, handler } of section.evtList)
                    target.removeEventListener(type, handler);
                section.evtList.splice(0);

                // Set event listener on section for click (does nothing, but needed to distinguish simple clicks from double-clicks)
                function section_click(e) {
                    if (context.operationInProcess) {
                        return;
                    }

                    // Stop a pending single-click
                    if (context.clickTimeout) {
                        clearTimeout(context.clickTimeout);
                        context.clickTimeout = null;
                    }

                    // Execute a timeout of 350 ms, to make sure it is a simple click and not a double click
                    context.clickTimeout = setTimeout(() => {
                        context.clickTimeout = null;
                    }, 350);
                };
                section.polyline.addEventListener('click', section_click);  // Add event listener to the section's polyline
                section.evtList.push({ target: section.polyline, type: 'click', handler: section_click });      // Register event listener

                // Set event listener on section for double-click
                const section_dblclick = (function(stageRef) {
                    return function(e) {
                        if (context.operationInProcess) {
                            displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                            
                            return;
                        }

                        context.operationInProcess = true;

                        // Retrieve stage number
                        let iRef = stages.indexOf(stageRef);
                        if (iRef === -1) {
                            context.operationInProcess = false;

                            return;     // Stage was removed; do nothing
                        }

                        // Stop a pending single-click
                        if (context.clickTimeout) {
                            clearTimeout(context.clickTimeout);
                            context.clickTimeout = null;
                        }
    
                        L.DomEvent.stopPropagation(e);  // Do not propagate event to map and document
        
                        if (context.editedStage !== null) 
                            quitEditStage();    // If another stage was being edited, set it to non edit status
                        else if (context.editedIntPl !== null) 
                            quitEditIntPl();    // If an interest place was being edited, set it to non edit status
                        
                        iRef = stages.indexOf(stageRef);    // A stage may have been removed preceding the current stage

                        setEnv4EdtStg(iRef);    // Set the double clicked stage to edit status

                        context.operationInProcess = false;
                    };   
                })(stage);
                section.polyline.addEventListener('dblclick', section_dblclick);  // Add event listener to the section's polyline
                section.evtList.push({ target: section.polyline, type: 'dblclick', handler: section_dblclick });    // Register event listener
            };

            // Process the points
            for (let j = 0; j < stage.points.length; j++) {
                const point = stage.points[j];

                // Delete event listeners on point
                for (const { target, type, handler } of point.evtList)
                    target.removeEventListener(type, handler);
                point.evtList.splice(0);

                // Change point's layout
                const latlng = point.marker.getLatLng();
                let newMarker = null;
                if (stage.points.length === 1) {
                    if (point.marker.options.icon != getStageStartEndIcon('purple', stage.color, 'deep')) {
                        newMarker = L.marker(point.marker.getLatLng(), {          // Create marker to represent the point on the map
                            icon: getStageStartEndIcon('purple', stage.color, 'deep'),
                            pane: 'markerNEPane',
                            draggable: false,
                            autoPan: false,
                            bubblingMouseEvents: true
                        }).addTo(map);
                    }
                } else if (j === 0) { 
                    if (point.marker.options.icon != getStageStartIcon('green', stage.color, 'deep')) {
                        newMarker = L.marker(point.marker.getLatLng(), {          // Create marker to represent the point on the map
                            icon: getStageStartIcon('green', stage.color, 'deep'),
                            pane: 'markerNEPane',
                            draggable: false,
                            autoPan: false,
                            bubblingMouseEvents: true
                        }).addTo(map);
                    }
                } else if (j < stage.points.length - 1) {
                    if (point.marker.options.icon != getTransparentIcon()) {
                        newMarker = L.marker(point.marker.getLatLng(), {          // Create marker to represent the point on the map
                            icon: getTransparentIcon(),
                            pane: 'markerNEPane',
                            draggable: false,
                            autoPan: false,
                            bubblingMouseEvents: true
                        }).addTo(map);
                    }
                } else {
                    if (point.marker.options.icon != getStageEndIcon('red', stage.color, 'deep')) {
                        newMarker = L.marker(point.marker.getLatLng(), {          // Create marker to represent the point on the map
                            icon: getStageEndIcon('red', stage.color, 'deep'),
                            pane: 'markerNEPane',
                            draggable: false,
                            autoPan: false,
                            bubblingMouseEvents: true
                        }).addTo(map);
                    }
                }
                if (newMarker != null) {
                    point.marker.remove();
                    point.marker = newMarker;
                }
                if (context.hideNonEdited && context.editedStage !== null)
                    point.marker.remove();

                // Set event listener on point for click
                function point_click(e) {
                    if (context.operationInProcess) {
                        return;
                    }

                    // Stop a pending single-click
                    if (context.clickTimeout) {
                        clearTimeout(context.clickTimeout);
                        context.clickTimeout = null;
                    }

                    // Execute a timeout of 350 ms, to make sure it is a simple click and not a double click
                    context.clickTimeout = setTimeout(() => {
                        context.clickTimeout = null;
                    }, 350);
                };
                point.marker.addEventListener('click', point_click);
                point.evtList.push({ target: point.marker, type: 'click', handler: point_click });    

                // Set event listener on point for double-click
                const point_dblclick = (function(stageRef) {
                    return function (e) {
                        if (context.operationInProcess) {
                            displayError(context.language === 'EN' ? 'Another operation is in process' : 'Une autre operation est en cours');
                            
                            return;
                        }
                        
                        context.operationInProcess = true;

                        let iRef = stages.indexOf(stageRef);
                        if (iRef === -1) {
                            context.operationInProcess = false;

                            return;     // Stage was removed; do nothing
                        }

                        // Stop the pending single-click
                        if (context.clickTimeout) {
                            clearTimeout(context.clickTimeout);
                            context.clickTimeout = null;
                        }
    
                        L.DomEvent.stopPropagation(e);  // Do not propagate event to map and document
        
                        quitEditStage();

                        iRef = stages.indexOf(stageRef);

                        setEnv4EdtStg(iRef);

                        context.operationInProcess = false;
                    }
                })(stage);
                point.marker.addEventListener('dblclick', point_dblclick);  // Add event listener to the section's marker
                point.evtList.push({ target: point.marker, type: 'dblclick', handler: point_dblclick });    // Register event listener
            }
            
            // Update stage information to be displayed in popup and show it (if selected)
            updateStageDataNProfile(stages[i], false);
        } else {
            stages.splice(i, 1);   // If the stage is empty, delete it
        }

        if (context.editedStage === i)
            context.editedStage = null;
    }

    //--------------------------------------------------
    // Split stage in two parts at the position clicked
    //--------------------------------------------------
    function splitStage() {
        // Register operation in process (to block other potential concurrent operations)
        context.operationInProcess = true;

        const stage = stages[context.editedStage];

        // Check that stage has at least two points
        if (!stage.points || stage.points.length < 2) {
            displayError(context.language === 'EN' ? 'Stage has less than two points and cannot be split' : 'Etape de moins de deux points ne pouvant pas être partagée');
            
            context.operationInProcess = false;
            
            return;
        }

        disableStagePointsDragging(stages[context.editedStage]);

        // Define cursor with scissors
        const svgScissors = `
            <svg xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 640 640">
                <path fill="black" d="M256 320L216.5 359.5C203.9 354.6 190.3 352 176 352C114.1 352 64 402.1 64 464C64 525.9 114.1 576 176 576C237.9 576 288 525.9 288 464C288 449.7 285.3 436.1 280.5 423.5L563.2 140.8C570.3 133.7 570.3 122.3 563.2 115.2C534.9 86.9 489.1 86.9 460.8 115.2L320 256L280.5 216.5C285.4 203.9 288 190.3 288 176C288 114.1 237.9 64 176 64C114.1 64 64 114.1 64 176C64 237.9 114.1 288 176 288C190.3 288 203.9 285.3 216.5 280.5L256 320zM353.9 417.9L460.8 524.8C489.1 553.1 534.9 553.1 563.2 524.8C570.3 517.7 570.3 506.3 563.2 499.2L417.9 353.9L353.9 417.9zM128 176C128 149.5 149.5 128 176 128C202.5 128 224 149.5 224 176C224 202.5 202.5 224 176 224C149.5 224 128 202.5 128 176zM176 416C202.5 416 224 437.5 224 464C224 490.5 202.5 512 176 512C149.5 512 128 490.5 128 464C128 437.5 149.5 416 176 416z"/>
            </svg>
        `;
        map.getContainer().style.cursor = `url("data:image/svg+xml;utf8,${encodeURIComponent(svgScissors)}") 8 8, crosshair`;

        // Define event handlers on sections
        for (let j = 0; j < stage.sections.length; j++) {
            const section = stage.sections[j];

            // Set event listener on section for click
            const section_click_for_split = (function(stageRef, sectionRef) {
                return async function(e) {
                    const iRef = stages.indexOf(stageRef);  // Retrieve stage index
                    if (iRef === -1) {
                        map.getContainer().style.cursor = 'crosshair';

                        enableStagePointsDragging(stages[context.editedStage]);
                        
                        context.operationInProcess = false;   // To prevent firing the single click handler

                        return;
                    }
                    const jRef = stageRef.sections.indexOf(sectionRef); // Retrieve section index
                    if (jRef === -1) {
                        map.getContainer().style.cursor = 'crosshair';

                        enableStagePointsDragging(stages[context.editedStage]);
                        
                        context.operationInProcess = false;   // To prevent firing the single click handler

                        return;
                    }

                    L.DomEvent.stopPropagation(e);  // Prevent map click from firing

                    // Remove event handlers that were added for splitting
                    removeSplitHandlers(stageRef);
                    document.removeEventListener('keydown', escKeyHandler);

                    const eLatLng = e.latlng;   // Retrieve clicked coordinates
                    const latlngs = sectionRef.polyline.getLatLngs();   // Retrieve section points
                    let {index: idx, point: latlng} = findClosestSectionAndPoint(latlngs, e.latlng);  // Find section point closest to the clicked point
                    if (idx < 0) {
                        map.getContainer().style.cursor = 'crosshair';

                        enableStagePointsDragging(stages[context.editedStage]);
                        
                        context.operationInProcess = false;   // To prevent firing the single click handler

                        return;     // When closest point was not found
                    }
                    
                    // Check whether altitude was found for first point and find it if necessary
                    if (!latlng.alt)
                        latlng = await fetchOpenMeteoElevation(latlng);

                    const latlngs1 = latlngs.slice(0, idx + 1).concat([latlng]);     // Retrieve the points before the closest point (including it)
                    const latlngs2 = [latlng].concat(latlngs.slice(idx + 1)); // Retrieve the points after the closest points (including it)
                    
                    const beforeState = { section: latlngs };
                    const afterState = { point: latlng, section1: latlngs1, section2: latlngs2 };
                    execute(new ClickSection2Split(stageRef, iRef, jRef, beforeState, afterState));

                    map.getContainer().style.cursor = 'crosshair';

                    enableStagePointsDragging(stages[context.editedStage]);
        
                    context.operationInProcess = false;   // To prevent firing the single click handler
                };
            })(stage, section);
            section.polyline.addEventListener('click', section_click_for_split);    // Add event listner to section
            section.evtList.push({ target: section.polyline, type: 'click', handler: section_click_for_split, role: 'split' });   // Register event listener 
        }

        // Define event handlers on points
        for (let j = 0; j < stage.points.length; j++) {
            const point = stage.points[j];

            // Set event listener on point for click
            const point_click_for_split = (function(stageRef, pointRef) {
                return async function(e) {
                    const iRef = stages.indexOf(stageRef);  // Retrieve stage index
                    if (iRef === -1) {
                        map.getContainer().style.cursor = 'crosshair';

                        enableStagePointsDragging(stages[context.editedStage]);
        
                        context.operationInProcess = false;   // To prevent firing the single click handler

                        return;
                    }
                    const jRef = stageRef.points.indexOf(pointRef); // Retrieve section index
                    if (jRef === -1) {
                        map.getContainer().style.cursor = 'crosshair';

                        enableStagePointsDragging(stages[context.editedStage]);
        
                        context.operationInProcess = false;   // To prevent firing the single click handler

                        return;
                    }
                    if (jRef === 0 || jRef === stageRef.points.length - 1) { 
                        map.getContainer().style.cursor = 'crosshair';

                        enableStagePointsDragging(stages[context.editedStage]);
        
                        context.operationInProcess = false;   // To prevent firing the single click handler

                        return;  // Stage cannot be split at first and last points
                    }

                    // Check whether altitude was found for point and find it if necessary
                    if (!stageRef.points[jRef].marker.getLatLng().alt)
                        stageRef.points[jRef].marker.setLatLng(await fetchOpenMeteoElevation(stageRef.points[jRef].marker.getLatLng()));

                    L.DomEvent.stopPropagation(e);  // Prevent map click from firing

                    // Remove event handlers that were added for splitting
                    removeSplitHandlers(stageRef);
                    document.removeEventListener('keydown', escKeyHandler);

                    const beforeState = null;
                    const afterState = null;
                    execute(new ClickPoint2Split(stageRef, iRef, jRef, beforeState, afterState));

                    map.getContainer().style.cursor = 'crosshair';

                    enableStagePointsDragging(stages[context.editedStage]);
        
                    context.operationInProcess = false;   // To prevent firing the single click handler
                };
            })(stage, point);
            point.marker.addEventListener('click', point_click_for_split);    // Add event listner to section
            point.evtList.push({ target: point.marker, type: 'click', handler: point_click_for_split, role: 'split' });   // Register event listener 
        }

        // Escape key handler just for split
        function escKeyHandler(e) {
            if ((e.key || '').toLowerCase() === 'escape') {
                L.DomEvent.stopPropagation(e);  // Do not propagate event to map and document

                // Remove handlers and wrapper
                document.removeEventListener('keydown', escKeyHandler);

                map.getContainer().style.cursor = 'crosshair';

                enableStagePointsDragging(stages[context.editedStage]);
        
                context.operationInProcess = false;   // Stop blocking the other operations
            }
        }
        document.addEventListener('keydown', escKeyHandler);

        // Function to remove the handlers created for split
        function removeSplitHandlers(stage) {
            for (const collection of [stage.sections, stage.points]) {
                for (const item of collection) {
                    if (item.evtList) {
                        for (let j = item.evtList.length - 1; j >= 0; j--) {
                            const evt = item.evtList[j];
                            if (evt.role === 'split') {
                                evt.target.removeEventListener(evt.type, evt.handler);
                                item.evtList.splice(j, 1);
                            }
                        }
                    }
                }
            }
        }
    }

    //*******************************************
    // CLASSES FOR REVERSIBLE ACTION MANAGEMENT *
    //*******************************************

    //------------------------------------------------------
    // Reversible command to change color of interest place
    //------------------------------------------------------
    class ChangeIntPlColor {
        constructor(intPl, intPlIdx, before, after) {
            this.intPl = intPl;
            this.intPlIdx = intPlIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            const intPl = this.intPl;
            const intPlIdx = this.intPlIdx;

            if (intPlIdx != context.editedIntPl) {
                quitEditIntPl();

                setEnv4EdtIntPl(intPlIdx);
            }

            intPl.color = this.before.color;

            intPl.marker.setIcon(getInterestPlaceIcon(this.before.color, "light"));
        }

        redo() {
            const intPl = this.intPl;
            const intPlIdx = this.intPlIdx;

            if (intPlIdx != context.editedIntPl) {
                quitEditIntPl();

                setEnv4EdtIntPl(intPlIdx);
            }

            intPl.color = this.after.color;

            intPl.marker.setIcon(getInterestPlaceIcon(this.after.color, "light"));
        }
    }

    //---------------------------------------------
    // Reversible command to change color of stage
    //---------------------------------------------
    class ChangeStageColor {
        constructor(stage, stageIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            const stage = this.stage;
            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            stage.color = this.before.color;

            stage.sections.forEach(section => {
                section.polyline.setStyle({ color: colors[this.before.color].light })
            });

            stage.points.forEach((point, i) => {
                if (i > 0 && i < stage.points.length - 1) {
                    point.marker.setIcon(getCircleIcon(this.before.color, 'light'));
                } else if (context.smallerIcons) {
                    if (stage.points.length === 1)
                        point.marker.setIcon(getStageStartEndIcon(null, this.before.color, 'light'));
                    else if (i === 0)
                        point.marker.setIcon(getStageStartIcon(null, this.before.color, 'light'));
                    else if (i === stage.points.length - 1)
                        point.marker.setIcon(getStageEndIcon(null, this.before.color, 'light'));
                }
            });
        }

        redo() {
            const stage = this.stage;
            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            stage.color = this.after.color;

            stage.sections.forEach(section => {
                section.polyline.setStyle({ color: colors[this.after.color].light })
            });

            stage.points.forEach((point, i) => {
                if (i > 0 && i < stage.points.length - 1) {
                    point.marker.setIcon(getCircleIcon(this.after.color, 'light'));
                } else if (context.smallerIcons) {
                    if (stage.points.length === 1)
                        point.marker.setIcon(getStageStartEndIcon(null, this.after.color, 'light'));
                    else if (i === 0)
                        point.marker.setIcon(getStageStartIcon(null, this.after.color, 'light'));
                    else if (i === stage.points.length - 1)
                        point.marker.setIcon(getStageEndIcon(null, this.after.color, 'light'));
                }
            });
        }
    }

    //----------------------------------------------------------
    // Reversible command to add point when clicking on the map
    //----------------------------------------------------------
    class ChangeStagePosition {
        constructor(stage, stageIdx, before, after) {
            this.stageIdx = stageIdx
            this.after = after;
        }

        undo() {
            const stageIdx = this.stageIdx;
            const newStageIdx = this.after.newStageIdx;

            if (newStageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(newStageIdx);
            }

            const stage = stages.splice(newStageIdx, 1)[0];    // Remove stage
            stages.splice(stageIdx, 0, stage);       // Insert it at new position
            context.editedStage = stageIdx;

            updateStageDataNProfile(stage, true);  // Update information to be displayed about the stage

            if (stageIdx < newStageIdx) {
                for (let i = stageIdx + 1; i < newStageIdx + 1; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }
            } else {
                for (let i = newStageIdx; i < stageIdx; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }
            }

            displayGlobalInfo();
        }

        redo() {
            const stageIdx = this.stageIdx;
            const newStageIdx = this.after.newStageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            const stage = stages.splice(stageIdx, 1)[0];    // Remove stage
            stages.splice(newStageIdx, 0, stage);       // Insert it at new position
            context.editedStage = newStageIdx;

            updateStageDataNProfile(stage, true);  // Update information to be displayed about the stage

            if (newStageIdx < stageIdx) {
                for (let i = newStageIdx + 1; i < stageIdx + 1; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }
            } else {
                for (let i = stageIdx; i < newStageIdx; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }
            }

            displayGlobalInfo();
        }
    }

    //----------------------------------------------------------
    // Reversible command to add point when clicking on the map
    //----------------------------------------------------------
    class ClickOnMap2AddPoint {
        constructor(stage, stageIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.before = before;
            this.after = after;
            this.stageRemoved = false;
        }

        undo() {
            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Remove last point
            for (const { target, type, handler } of stage.points[stage.points.length - 1].evtList)    // Remove event listeners
                target.removeEventListener(type, handler);
            stage.points[stage.points.length - 1].marker.remove();
            stage.points.pop();   // Remove point from stage

            // Adjust layout of previous point 
            if (stage.points.length > 1) {
                stage.points[stage.points.length - 1].marker.setIcon(getStageEndIcon('red', stage.color, 'light'));
            } else if (stage.points.length > 0) {
                stage.points[stage.points.length - 1].marker.setIcon(getStageStartEndIcon('purple', stage.color, 'light'));
            }
                
            // Remove section
            if (stage.sections.length > 0) {
                const stageDistAfter = stage.sections[stage.sections.length - 1].sectionDist;
                for (const { target, type, handler } of stage.sections[stage.sections.length - 1].evtList)    // Remove event listeners
                    target.removeEventListener(type, handler);
                stage.sections[stage.sections.length - 1].polyline.remove();
                stage.sections.pop();   // Remove section from stage
                stage.distance -= stageDistAfter;
            }
        
            // Restore previous point's and previous section's positions
            if (this.before.previousPoint != null && stage.points.length > 0) {
                stage.points[stage.points.length - 1].marker.setLatLng(this.before.previousPoint); // Adjust last point's position
                if (stage.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    let latlngs = stage.sections[stage.sections.length - 1].polyline.getLatLngs()
                    latlngs[latlngs.length - 1] = this.before.previousPoint;
                    stage.sections[stage.sections.length - 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[stage.sections.length - 1].segmentDists;
                    const segDistBefore = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    const segDistAfter = segDists[segDists.length - 1];
                    segDists[segDists.length - 1] = segDistBefore;
                    stage.sections[stage.sections.length - 1].sectionDist = stage.sections[stage.sections.length - 1].sectionDist - segDistAfter + segDistBefore;
                    stage.distance = stage.distance - segDistAfter + segDistBefore;
                }
            }

            if (stage.points.length > 0) {
                // Update distance
                if (stage.points.length > 1) {  // When not first point
                    [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate/update ascent and descent for the stage
                } else {    // Single point
                    stage.distance = 0;
                    stage.ascent = null;
                    stage.descent = null;
                }
                
                updateStageDataNProfile(stage, true);  // Update information to be displayed about the stage

                displayGlobalInfo();

                removeStageMapNChartMarkers();
            } else {
                // Remove information popup
                if (stage.infoPop)
                    stage.infoPop.remove();

                stages.splice(stageIdx, 1);

                this.stageRemoved = true;

                context.editedStage = null;

                // Set environment to non edit mode
                setEnv4NonEdt(true);

                for (let i = stageIdx; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }

                displayGlobalInfo();
            }
        }

        redo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (this.stageRemoved) {
                stages.splice(stageIdx, 0, stage);
                this.stageRemoved = false;
            }

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Adjust previous point's and previous section's positions using BRouter response
            if (this.before.previousPoint != null && this.after.previousPoint != null && stage.points.length > 0) {
                stage.points[stage.points.length - 1].marker.setLatLng(this.after.previousPoint); // Adjust last point's position
                if (stage.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    let latlngs = stage.sections[stage.sections.length - 1].polyline.getLatLngs()
                    latlngs[latlngs.length - 1] = this.after.previousPoint;
                    stage.sections[stage.sections.length - 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[stage.sections.length - 1].segmentDists;
                    const segDistBefore = segDists[segDists.length - 1];
                    const segDistAfter = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    segDists[segDists.length - 1] = segDistAfter;
                    stage.sections[stage.sections.length - 1].sectionDist = stage.sections[stage.sections.length - 1].sectionDist - segDistBefore + segDistAfter;
                    stage.distance = stage.distance - segDistBefore + segDistAfter;
                }
            }

            // Adjust layout of previous point 
            if (stage.points.length > 1) {
                stage.points[stage.points.length - 1].marker.setIcon(getCircleIcon(stage.color, 'light'));
            } else if (stage.points.length > 0) {
                stage.points[stage.points.length - 1].marker.setIcon(getStageStartIcon('green', stage.color, 'light'));
            }
                
            // Create and record point
            const newMarker = L.marker(this.after.nextPoint, { 
                icon: getStageEndIcon('red', stage.color, 'light'), 
                pane: 'markerEditPane', 
                draggable: true, 
                autoPan: false, 
                bubblingMouseEvents: true 
            }).addTo(map);    // Create marker to represent the point on the map
            stage.points.push({marker: newMarker, evtList: []});   // Add point to stage


            setPoint4Edit(stageIdx, stage.points.length - 1);     // Set new point's layout and event listeners for edit mode

            // Add a section and update distance
            if (stage.points.length > 1) {  // When not first point
                let segmentDistsAfter = null;
                let sectionDistAfter = null;
                [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.newPoints);
                const newPolyline = L.polyline(this.after.newPoints).addTo(map);    // Create polyline to represent section on the map   
                // Add section to stage                
                stage.sections.push({polyline: newPolyline, segmentDists: segmentDistsAfter, sectionDist: sectionDistAfter, routerProfile: context.routerProfile, evtList: []});

                setSection4Edit(stageIdx, stage.sections.length - 1);    // Set new section's layout and event listeners for edit mode
        
                stage.distance += sectionDistAfter;    // Update stage distance

                [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate/update ascent and descent for the stage
            }
                  
            updateStageDataNProfile(stage, true);  // Update information to be displayed about the stage
            
            if (stage.points.length === 1) {
                for (let i = stageIdx + 1; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }
            }

            displayGlobalInfo();      
        }
    }

    //---------------------------------------------------------------------
    // Reversible command to add interest place when clicking on the map
    //---------------------------------------------------------------------
    class ClickOnMap2AddIntPl {
        constructor(intPl, intPlIdx, before, after) {
            this.intPl = intPl;
            this.intPlIdx = intPlIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            const intPl = this.intPl;
            const intPlIdx = this.intPlIdx;

            // Remove interest place events
            if (intPl.evList !== null)
                for (const { target, type, handler } of intPl.evtList)    // Remove event listeners
                    target.removeEventListener(type, handler);

            // Remove marker
            intPl.marker.remove();

            // Remove information popup
            if (intPl.infoPop)
                intPl.infoPop.remove();

            interestPlaces.splice(intPlIdx, 1);   // Remove interest place from list

            this.intPlIdx = null;
            this.intPl = null;

            context.editedIntPl = null;

            // Set environment to non edit mode
            setEnv4NonEdt(true);
        }

        redo() {
            const intPl = createNewEmptyIntPl();

            // Create and record point
            const newMarker = L.marker(this.after.point, { 
                icon: getInterestPlaceIcon(context.intPlDefaultColor, 'light'), 
                pane: 'markerEditPane', 
                draggable: true, 
                autoPan: false, 
                bubblingMouseEvents: true 
            }).addTo(map);    // Create marker to represent the point on the map
            intPl.marker = newMarker;   // Add marker to interest place

            interestPlaces.push(intPl);

            this.intPlIdx = interestPlaces.length - 1;
            this.intPl = intPl;

            if (context.editedIntPl !== null)
                setIntPl4NonEdt(context.editedIntPl);

            setIntPl4Edt(interestPlaces.length - 1);     // Set new point's layout and event listeners for edit mode
        }
    }

    //----------------------------------------------------------------
    // Reversible command to a selected stage after the edited stage
    //----------------------------------------------------------------
    class Click2MergeAfter {
        constructor(stage, stageIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            // Find out stage
            const stage = this.stage;

            let stageIdx = stages.indexOf(stage);

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Restore stage before
            const stage2 = this.before.afterStage;
            const stageIdx2 = this.before.afterStageIdx;
            stages.splice(stageIdx2, 0, stage2);

            if (this.after.linkSectionLatlngs != null) {
                const idx = stage.sections.length - this.before.afterStageSectNb - 1;
                for (const { target, type, handler } of stage.sections[idx].evtList)
                    target.removeEventListener(type, handler);
                stage.sections[idx].polyline.remove();
                const sectionDist = stage.sections[idx].sectionDist; 
                stage.sections.splice(idx, 1);
                stage.distance -= sectionDist;
            } else {
                const newMarker = L.marker(stage.points[stage.sections.length - this.before.afterStageSectNb].marker.getLatLng(), {
                    icon: getCircleIcon(stage.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
                stage.points.splice(stage.sections.length - this.before.afterStageSectNb, 0, { marker: newMarker, evtList: [] });
            }

            const splicePos = stage.sections.length - this.before.afterStageSectNb;
            const movedSections = stage.sections.splice(splicePos);
            const movedPoints = stage.points.splice(splicePos + 1);
            stage.sections.splice(splicePos);
            stage.points.splice(splicePos + 1);
            stage.distance -= stage2.distance;

            stage2.sections.push(...movedSections);     // Merge the sections of the two stages
            stage2.points.push(...movedPoints);     // Merge the points of the two stages

            // Adjust last point's and last section's positions of edited track using BRouter response
            if (this.before.beforePointLatlng != null) {     // When BRouter was used
                stage.points[stage.points.length - 1].marker.setLatLng(this.before.beforePointLatlng); // Adjust last point's position
                if (stage.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    const latlngs = stage.sections[stage.sections.length - 1].polyline.getLatLngs();
                    latlngs[latlngs.length - 1] = this.before.beforePointLatlng;
                    stage.sections[stage.sections.length - 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[stage.sections.length - 1].segmentDists;
                    const segDistBefore = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    const segDistAfter = segDists[segDists.length - 1];
                    segDists[segDists.length - 1] = segDistBefore;
                    stage.sections[stage.sections.length - 1].sectionDist = stage.sections[stage.sections.length - 1].sectionDist - segDistAfter + segDistBefore;
                    stage.distance = stage.distance - segDistAfter + segDistBefore;
                }                            
            }

            // Adjust first point's and first section's positions of after track using BRouter response
            if (this.before.afterPointLatlng != null) {     // When BRouter was used
                stage2.points[0].marker.setLatLng(this.before.afterPointLatlng); // Adjust first point's position
                if (stage2.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    let latlngs = stage2.sections[0].polyline.getLatLngs();
                    latlngs[0] = this.before.afterPointLatlng;
                    stage2.sections[0].polyline.setLatLngs(latlngs);
                    const segDists = stage2.sections[0].segmentDists;
                    const segDistBefore = haversine(latlngs[0], latlngs[1]);
                    const segDistAfter = segDists[0];
                    segDists[0] = segDistBefore;
                    stage2.sections[0].sectionDist = stage2.sections[0].sectionDist - segDistAfter + segDistBefore;
                    stage2.distance = stage2.distance - segDistAfter + segDistBefore;
                }
            }

            stageIdx = stages.indexOf(stage);
            context.editedStage = stageIdx;

            setEnv4EdtStg(stageIdx);    // Set new stage layout and event listeners for edit mode

            setStg4NonEdt(stageIdx2, false);    // Set new stage layout and event listeners for edit mode

            removeStageMapNChartMarkers();

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate stage ascent and descent
                
            updateStageDataNProfile(stage, true);   // Update stage information to be displayed in popup and show it (if selected)
            updateStageDataNProfile(stage2, false);   // Update stage information to be displayed in popup and show it (if selected)

            if (stageIdx < stageIdx2) {
                for (let i = stageIdx + 1; i < stages.length; i++) {
                    if (i != stageIdx2) 
                        updateStageDataNProfile(stages[i], false);
                }
            } else {
                for (let i = stageIdx2; i < stages.length; i++) {
                    if (i != stageIdx) 
                        updateStageDataNProfile(stages[i], false);
                }
            }

            displayGlobalInfo();
        }

        redo() {
            const stage = this.stage;

            let stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }
            stageIdx = stages.indexOf(stage);

            const stage2 = this.before.afterStage;
            const stageIdx2 = this.before.afterStageIdx;

            // Adjust last point's and last section's positions of edited track using BRouter response
            if (this.after.beforePointLatlng != null) {     // When BRouter was used
                stage.points[stage.points.length - 1].marker.setLatLng(this.after.beforePointLatlng); // Adjust last point's position
                if (stage.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    const latlngs = stage.sections[stage.sections.length - 1].polyline.getLatLngs();
                    latlngs[latlngs.length - 1] = this.after.beforePointLatlng;
                    stage.sections[stage.sections.length - 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[stage.sections.length - 1].segmentDists;
                    const segDistBefore = segDists[segDists.length - 1];
                    const segDistAfter = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    segDists[segDists.length - 1] = segDistAfter;
                    stage.sections[stage.sections.length - 1].sectionDist = stage.sections[stage.sections.length - 1].sectionDist - segDistBefore + segDistAfter;
                    stage.distance = stage.distance - segDistBefore + segDistAfter;
                }                            
            }

            // Adjust first point's and first section's positions of after track using BRouter response
            if (this.after.afterPointLatlng != null) {     // When BRouter was used
                stage2.points[0].marker.setLatLng(this.after.afterPointLatlng); // Adjust first point's position
                if (stage2.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    let latlngs = stage2.sections[0].polyline.getLatLngs();
                    latlngs[0] = this.after.afterPointLatlng;
                    stage2.sections[0].polyline.setLatLngs(latlngs);
                    const segDists = stage2.sections[0].segmentDists;
                    const segDistBefore = segDists[0];
                    const segDistAfter = haversine(latlngs[0], latlngs[1]);
                    segDists[0] = segDistAfter;
                    stage2.sections[0].sectionDist = stage.sections[0].sectionDist - segDistBefore + segDistAfter;
                    stage2.distance = stage2.distance - segDistBefore + segDistAfter;
                }
            }

            if (this.after.linkSectionLatlngs != null) {
                const newPolyline = L.polyline(this.after.linkSectionLatlngs).addTo(map);
                stage.sections.push({ polyline: newPolyline, evtList: [] });
                stage.sections[stage.sections.length - 1].routerProfile = stage.sections[stage.sections.length - 2].routerProfile;
                let segmentDistsAfter = null;
                let sectionDistAfter = null;
                [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.linkSectionLatlngs);
                stage.sections[stage.sections.length - 1].segmentDists = segmentDistsAfter;
                stage.sections[stage.sections.length - 1].sectionDist = sectionDistAfter;
                stage.distance += sectionDistAfter;
            } else {
                for (const { target, type, handler } of stage2.points[0].evtList)
                    target.removeEventListener(type, handler);
                stage2.points[0].marker.remove();
                stage2.points.shift();
            }

            stage.sections.push(...stage2.sections);     // Merge the sections of the two stages
            stage.points.push(...stage2.points);     // Merge the points of the two stages

            stage.distance += stage2.distance;

            // Remove all sections and all points from stage2
            stage2.points.length = 0;
            stage2.sections.length = 0;

            if (stage2.infoPop)
                stage2.infoPop.remove();

            stages.splice(stageIdx2, 1);     // Remove stage2

            stageIdx = stages.indexOf(stage);
            context.editedStage = stageIdx;
                
            setEnv4EdtStg(stageIdx);    // Set new stage layout and event listeners for edit mode

            removeStageMapNChartMarkers();

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate stage ascent and descent
                
            updateStageDataNProfile(stage, true);   // Update stage information to be displayed in popup and show it (if selected)

            if (stageIdx < stageIdx2) {
                for (let i = stageIdx + 1; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);
                }
            } else {
                for (let i = stageIdx2; i < stages.length; i++) {
                    if (i != stageIdx) 
                        updateStageDataNProfile(stages[i], false);
                }
            }

            displayGlobalInfo();
        }
    }

    //----------------------------------------------------------------
    // Reversible command to a selected stage before the edited stage
    //----------------------------------------------------------------
    class Click2MergeBefore {
        constructor(stage, stageIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            // Find out stage
            const stage = this.stage;

            let stageIdx= stages.indexOf(stage);

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Restore stage before
            const stage2 = this.before.beforeStage;
            const stageIdx2 = this.before.beforeStageIdx;
            stages.splice(stageIdx2, 0, stage2);

            if (this.after.linkSectionLatlngs != null) {
                for (const { target, type, handler } of stage.sections[this.before.beforeStageSectNb].evtList)
                    target.removeEventListener(type, handler);
                stage.sections[this.before.beforeStageSectNb].polyline.remove();
                const sectionDist = stage.sections[this.before.beforeStageSectNb].sectionDist;
                stage.sections.splice(this.before.beforeStageSectNb, 1);
                stage.distance -= sectionDist;
            } else {
                const newMarker = L.marker(stage.points[this.before.beforeStageSectNb].marker.getLatLng(), {
                    icon: getStageStartIcon('green', stage.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
                stage.points.splice(this.before.beforeStageSectNb + 1, 0, { marker: newMarker, evtList: [] });
            }

            const movedSections = stage.sections.splice(0, this.before.beforeStageSectNb);
            const movedPoints = stage.points.splice(0, this.before.beforeStageSectNb + 1);

            stage2.sections.push(...movedSections);     // Merge the sections of the two stages
            stage2.points.push(...movedPoints);     // Merge the points of the two stages

            // Adjust last point's and last section's positions of before track using BRouter response
            if (this.before.beforePointLatlng != null) {     // When BRouter was used
                stage2.points[stage2.points.length - 1].marker.setLatLng(this.before.beforePointLatlng); // Adjust last point's position
                if (stage2.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    const latlngs = stage2.sections[stage2.sections.length - 1].polyline.getLatLngs();
                    latlngs[latlngs.length - 1] = this.before.beforePointLatlng;
                    stage2.sections[stage2.sections.length - 1].polyline.setLatLngs(latlngs);
                    const segDists = stage2.sections[stage2.sections.length - 1].segmentDists;
                    const segDistBefore = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    const segDistAfter = segDists[segDists.length - 1];
                    segDists[segDists.length - 1] = segDistBefore;
                    stage2.sections[stage2.sections.length - 1].sectionDist = stage2.sections[stage2.sections.length - 1].sectionDist - segDistAfter + segDistBefore;
                    stage2.distance = stage2.distance - segDistAfter + segDistBefore;
                }                            
            }

            // Adjust first point's and first section's positions of edited track using BRouter response
            if (this.before.afterPointLatlng != null) {     // When BRouter was used
                stage.points[0].marker.setLatLng(this.before.afterPointLatlng); // Adjust first point's position
                if (stage.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    let latlngs = stage.sections[0].polyline.getLatLngs();
                    latlngs[0] = this.before.afterPointLatlng;
                    stage.sections[0].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[0].segmentDists;
                    const segDistBefore = haversine(latlngs[0], latlngs[1]);
                    const segDistAfter = segDists[0];
                    segDists[0] = segDistBefore;
                    stage.sections[0].sectionDist = stage.sections[0].sectionDist - segDistAfter + segDistBefore;
                    stage.distance = stage.distance - segDistAfter + segDistBefore;
                }
            }

            stage.distance -= stage2.distance

            stageIdx = stages.indexOf(stage);
            context.editedStage = stageIdx;

            setEnv4EdtStg(stageIdx);    // Set new stage layout and event listeners for edit mode

            setStg4NonEdt(stageIdx2, false);    // Set new stage layout and event listeners for edit mode

            removeStageMapNChartMarkers();

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate stage ascent and descent
                
            updateStageDataNProfile(stage, true);   // Update stage information to be displayed in popup and show it (if selected)
            updateStageDataNProfile(stage2, false);   // Update stage information to be displayed in popup and show it (if selected)

            if (stageIdx < stageIdx2) {
                for (let i = stageIdx + 1; i < stages.length; i++) {
                    if (i != stageIdx2) 
                        updateStageDataNProfile(stages[i], false);
                }
            } else {
                for (let i = stageIdx2; i < stages.length; i++) {
                    if (i != stageIdx) 
                        updateStageDataNProfile(stages[i], false);
                }
            }

            displayGlobalInfo();
        }

        redo() {
            // Find out stage
            const stage = this.stage;

            let stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            const stage2 = this.before.beforeStage;
            const stageIdx2 = this.before.beforeStageIdx;

            // Adjust last point's and last section's positions of before track using BRouter response
            if (this.after.beforePointLatlng != null) {     // When BRouter was used
                stage2.points[stage2.points.length - 1].marker.setLatLng(this.after.beforePointLatlng); // Adjust last point's position
                if (stage2.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    const latlngs = stage2.sections[stage2.sections.length - 1].polyline.getLatLngs();
                    latlngs[latlngs.length - 1] = this.after.beforePointLatlng;
                    stage2.sections[stage2.sections.length - 1].polyline.setLatLngs(latlngs);
                    const segDists = stage2.sections[stage2.sections.length - 1].segmentDists;
                    const segDistBefore = segDists[segDists.length - 1];
                    const segDistAfter = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    segDists[segDists.length - 1] = segDistAfter;
                    stage2.sections[stage2.sections.length - 1].sectionDist = stage2.sections[stage2.sections.length - 1].sectionDist - segDistBefore + segDistAfter;
                    stage2.distance = stage2.distance - segDistBefore + segDistAfter;
                }                            
            }

            // Adjust first point's and first section's positions of edited track using BRouter response
            if (this.after.afterPointLatlng != null) {     // When BRouter was used
                stage.points[0].marker.setLatLng(this.after.afterPointLatlng); // Adjust first point's position
                if (stage.sections.length > 0) { // When there are sections in the stage, adjust last section's end position
                    let latlngs = stage.sections[0].polyline.getLatLngs();
                    latlngs[0] = this.after.afterPointLatlng;
                    stage.sections[0].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[0].segmentDists;
                    const segDistBefore = segDists[0];
                    const segDistAfter = haversine(latlngs[0], latlngs[1]);
                    segDists[0] = segDistAfter;
                    stage.sections[0].sectionDist = stage.sections[0].sectionDist - segDistBefore + segDistAfter;
                    stage.distance = stage.distance - segDistBefore + segDistAfter;
                }
            }

            if (this.after.linkSectionLatlngs != null) {
                const newPolyline = L.polyline(this.after.linkSectionLatlngs).addTo(map);
                stage.sections.unshift({polyline: newPolyline, evtList: []});
                stage.sections[0].routerProfile = stage.sections[1].routerProfile;
                let segmentDistsAfter = null;
                let sectionDistAfter = null;
                [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.linkSectionLatlngs);
                stage.sections[0].segmentDists = segmentDistsAfter;
                stage.sections[0].sectionDist = sectionDistAfter;
                stage.distance += sectionDistAfter;
            } else {
                for (const { target, type, handler } of stage2.points[stage2.points.length - 1].evtList)
                    target.removeEventListener(type, handler);
                stage2.points[stage2.points.length - 1].marker.remove();
                stage2.points.pop();
            }

            stage.sections.unshift(...stage2.sections);     // Merge the sections of the two stages
            stage.points.unshift(...stage2.points);     // Merge the points of the two stages

            stage.distance += stage2.distance;

            // Remove all sections and all points from stage2
            stage2.points.length = 0;
            stage2.sections.length = 0;

            if (stage2.infoPop)
                stage2.infoPop.remove();

            stages.splice(stageIdx2, 1);     // Remove stage2

            stageIdx = stages.indexOf(stage);
            context.editedStage = stageIdx;
                
            setEnv4EdtStg(stageIdx);    // Set new stage layout and event listeners for edit mode

            removeStageMapNChartMarkers();

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate stage ascent and descent
                
            updateStageDataNProfile(stage, true);   // Update stage information to be displayed in popup and show it (if selected)

            if (stageIdx < stageIdx2) {
                for (let i = stageIdx + 1; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);
                }
            } else {
                for (let i = stageIdx2; i < stages.length; i++) {
                    if (i != stageIdx) 
                        updateStageDataNProfile(stages[i], false);
                }
            }

            displayGlobalInfo();
        }
    }

    //--------------------------------------------------------------
    // Reversible command to split a stage when clicking on a point
    //--------------------------------------------------------------
    class ClickPoint2Split {
        constructor(stage, stageIdx, pointIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.pointIdx = pointIdx;
            this.before = before;
            this.after = after;
            this.stageRemoved = null;
            this.stageRemovedIdx = -1;
        }

        undo() {
            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            let point = stage.points[this.pointIdx];   // Find out section

            // Remove event listeners on section and points to be removed
            for (const { target, type, handler } of stages[stageIdx + 1].points[0].evtList)
                target.removeEventListener(type, handler);
        
            // Delete section and points
            stages[stageIdx + 1].points[0].marker.remove();
            stages[stageIdx + 1].points.shift();

            if (stages[stageIdx + 1].infoPop)
                stages[stageIdx + 1].infoPop.remove();

            // Merge stages
            stage.points.push(...stages[stageIdx + 1].points);
            stage.sections.push(...stages[stageIdx + 1].sections);

            // Remove all sections and all points from stage to be removed
            stages[stageIdx + 1].points.length = 0;
            stages[stageIdx + 1].sections.length = 0;

            if (stages[stageIdx + 1].infoPop)
                stages[stageIdx + 1].infoPop.remove();

            // Register removed stage
            this.stageRemoved = stages[stageIdx + 1];
            this.stageRemovedIdx = stageIdx + 1;

            stages.splice(stageIdx + 1, 1);    // Delete second stage

            setEnv4EdtStg(stageIdx);    // Set stage layout and event listeners for edit mode
            context.editedStage = stageIdx;

            stage.distance += this.stageRemoved.distance;   // Calculate stage distance

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate old stage ascent and descent
                
            // Update stage information to be displayed in popup and show it (if selected)
            updateStageDataNProfile(stage, true);

            for (let i = stageIdx + 1; i < stages.length; i++) {
                updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
            }

            displayGlobalInfo();

            removeStageMapNChartMarkers();
        }

        redo() {
            let stageRestored = false;

            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Restore removed stage if needed
            if (this.stageRemoved != null) {
                stages.splice(this.stageRemovedIdx, 0, this.stageRemoved);
                this.stageRemoved = null;
                this.stageRemovedIdx = -1;
                stageRestored = true;
            }

            let point = stage.points[this.pointIdx];  // Find out point

            const movedSections = stage.sections.splice(this.pointIdx);
            const movedPoints = stage.points.splice(this.pointIdx + 1);

            let stage2 = null;
            if (stageRestored) {
                stage2 = stages[stageIdx + 1];
            } else {
                stage2 = createNewEmptyStage();   // Create new stage
                stages.splice(stageIdx + 1, 0, stage2);  // Insert new stage into array of stages
            }

            stage2.sections.push(...movedSections);
        
            const newMarker = L.marker(point.marker.getLatLng(), {
                icon: getCircleIcon(stage.color, 'light'),
                pane: 'markerEditPane',
                draggable: true,
                autoPan: false,
                bubblingMouseEvents: true
            }).addTo(map);
            stage2.points.push({ marker: newMarker, evtList: [] });

            stage2.points.push(...movedPoints);

            if (stage.name != null)
                stage2.name = stage.name + ' (2)';
                    
            setStg4NonEdt(stageIdx, false);    // Set old stage layout and event listeners for edit mode
            setStg4Edt(stageIdx + 1);    // Set new stage layout and event listeners for edit mode

            // Update stage distances
            if (!stageRestored) {
                let stage2Dist = 0;
                stage2.sections.forEach(section => {
                    stage2Dist += section.sectionDist;
                });
                stage2.distance = stage2Dist;
            }

            stage.distance -= stage2.distance;

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate old stage ascent and descent

            updateStageDataNProfile(stage, false);

            if (!stageRestored) {
                [stage2.ascent, stage2.descent] = calculateAscentAndDescent(stage2);    // Calculate new stage ascent and descent
            }
            updateStageDataNProfile(stage2, true);

            for (let i = stageIdx + 2; i < stages.length; i++) {
                updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
            }

            displayGlobalInfo();
        }
    }

    //----------------------------------------------------------------
    // Reversible command to split a stage when clicking on a section
    //----------------------------------------------------------------
    class ClickSection2Split {
        constructor(stage, stageIdx, sectionIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.sectionIdx = sectionIdx;
            this.before = before;
            this.after = after;
            this.stageRemoved = null;
            this.stageRemovedIdx = -1;
        }

        undo() {
            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            let section = stage.sections[this.sectionIdx];   // Find out section

            // Remove event listeners on section and points to be removed
            for (const { target, type, handler } of stage.points[stage.points.length - 1].evtList)
                target.removeEventListener(type, handler);
            for (const { target, type, handler } of stages[stageIdx + 1].points[0].evtList)
                target.removeEventListener(type, handler);
            for (const { target, type, handler } of stages[stageIdx + 1].sections[0].evtList)
                target.removeEventListener(type, handler);
        
            // Delete section and points
            stage.points[stage.points.length - 1].marker.remove();
            stage.points.pop();

            stages[stageIdx + 1].points[0].marker.remove();
            stages[stageIdx + 1].points.shift();

            stages[stageIdx + 1].sections[0].polyline.remove();
            stages[stageIdx + 1].sections.shift();

            // Merge stages
            stage.points.push(...stages[stageIdx + 1].points);
            stage.sections.push(...stages[stageIdx + 1].sections);

            // Remove all sections and all points from stage to be removed
            stages[stageIdx + 1].points.length = 0;
            stages[stageIdx + 1].sections.length = 0;

            if (stages[stageIdx + 1].infoPop)
                stages[stageIdx + 1].infoPop.remove();

            // Register removed stage
            this.stageRemoved = stages[stageIdx + 1];
            this.stageRemovedIdx = stageIdx + 1;

            stages.splice(stageIdx + 1, 1);    // Remove stage

            // Update section
            section.polyline.setLatLngs(this.before.section);

            setEnv4EdtStg(stageIdx);    // Set new stage layout and event listeners for edit mode
            context.editedStage = stageIdx;

            stage.distance += this.stageRemoved.distance;   // Calculate stage distance

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate old stage ascent and descent
                
            // Update stage information to be displayed in popup and show it (if selected)
            updateStageDataNProfile(stage, true);

            for (let i = stageIdx + 1; i < stages.length; i++) {
                updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
            }

            displayGlobalInfo();

            removeStageMapNChartMarkers();
        }

        redo() {
            let stageRestored = false;

            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Restore removed stage if needed
            if (this.stageRemoved != null) {
                stages.splice(this.stageRemovedIdx, 0, this.stageRemoved);
                this.stageRemoved = null;
                this.stageRemovedIdx = -1;
                stageRestored = true;
            }

            let section = stage.sections[this.sectionIdx];  // Find out section

            let stage2 = null;
            if (stageRestored) {
                stage2 = stages[stageIdx + 1];
            } else {
                stage2 = createNewEmptyStage();   // Create new stage
                stage2.color = stage.color;
                stages.splice(stageIdx + 1, 0, stage2);  // Insert new stage into array of stages
            }

            const movedSections = stage.sections.splice(this.sectionIdx + 1);
            const movedPoints = stage.points.splice(this.sectionIdx + 1);

            const polyline2 = L.polyline(this.after.section2).addTo(map);
            polyline2.setStyle({ color: stage.color });
            stage2.sections.push({polyline: polyline2, evtList: []});   // Add section to new stage
            let segmentDistsAfter = null;
            let sectionDistAfter = null;
            [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.section2);
            stage2.sections[0].segmentDists = segmentDistsAfter;
            stage2.sections[0].sectionDist = sectionDistAfter;
            stage2.sections[0].routerProfile = section.routerProfile;
            
            stage2.sections.push(...movedSections);

            const newMarker2 = L.marker(this.after.point, {
                icon: getCircleIcon(stage.color, 'light'),
                pane: 'markerEditPane',
                draggable: true,
                autoPan: false,
                bubblingMouseEvents: true
            }).addTo(map);
            stage2.points.push({ marker: newMarker2, evtList: [] });

            stage2.points.push(...movedPoints);

            if (stage.name != null)
                stage2.name = stage.name + ' (2)';
                        
            section.polyline.setLatLngs(this.after.section1);
            segmentDistsAfter = null;
            sectionDistAfter = null;
            [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.section1);
            section.segmentDists = segmentDistsAfter;
            section.sectionDist = sectionDistAfter;

            const newMarker1 = L.marker(this.after.point, {
                icon: getCircleIcon(stage.color, 'light'),
                pane: 'markerEditPane',
                draggable: true,
                autoPan: false,
                bubblingMouseEvents: true
            }).addTo(map);
            stage.points.splice(this.sectionIdx + 1, 0, { marker: newMarker1, evtList: [] });

            setStg4NonEdt(stageIdx, false);    // Set old stage layout and event listeners for edit mode
            setEnv4EdtStg(stageIdx + 1);    // Set new stage layout and event listeners for edit mode

            // Update stage distances
            if (!stageRestored) {
                let stage2Dist = 0;
                stage2.sections.forEach(section => {
                    stage2Dist += section.sectionDist;
                });
                stage2.distance = stage2Dist;
            }

            stage.distance -= stage2.distance;   // Calculate old stage distance
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate old stage ascent and descent
            updateStageDataNProfile(stage, false);

            if (!stageRestored) {
                [stage2.ascent, stage2.descent] = calculateAscentAndDescent(stage2);    // Calculate new stage ascent and descent
            }
            updateStageDataNProfile(stage2, true);

            for (let i = stageIdx + 2; i < stages.length; i++) {
                updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
            }

            displayGlobalInfo();
        }
    }

    //---------------------------------------------------------
    // Reversible command to remove the first point of a stage
    //---------------------------------------------------------
    class DeleteFirstPoint {
        constructor(stage, stageIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.before = before;
            this.after = after;
            this.stageRemoved = false;
        }

        undo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (this.stageRemoved) {
                stages.splice(stageIdx, 0, stage);
                this.stageRemoved = false;
            }

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Restore last section and last point
            const newMarker = L.marker(this.before.point, {
                icon: getCircleIcon(stage.color, 'light'),
                pane: 'markerEditPane',
                draggable: true,
                autoPan: false,
                bubblingMouseEvents: true
            }).addTo(map);
            stage.points = [{ marker: newMarker, evtList: [] }].concat(stage.points);
            setPoint4Edit(stageIdx, 0);     // Set new point's layout and event listeners for edit mode

            if (this.before.section != null) {
                const newPolyline = L.polyline(this.before.section).addTo(map);
                stage.sections = [{ polyline: newPolyline, evtList: [] }].concat(stage.sections);
                let segmentDistsBefore = null;
                let sectionDistBefore = null;
                [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(this.before.section);
                stage.sections[0].segmentDists = segmentDistsBefore;
                stage.sections[0].sectionDist = sectionDistBefore;
                stage.sections[0].routerProfile = this.before.routerProfile;
                stage.distance = stage.distance + sectionDistBefore;
                setSection4Edit(stageIdx, 0);
            }
            
            if (this.before.section != null) {
                // Update first point layout
                stage.points[0].marker.setIcon(getStageStartIcon('green', stage.color, 'light'));
                // Update next point layout
                if (stage.points.length > 2)
                    stage.points[1].marker.setIcon(getCircleIcon(stage.color, 'light'));
                else
                    stage.points[1].marker.setIcon(getStageEndIcon('red', stage.color, 'light'));
            } else 
                    stage.points[0].marker.setIcon(getStageStartEndIcon('purple', stage.color, 'light'));

            // Calculate/update stage ascent/descent
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);

            // Update information to be displayed about the stage
            updateStageDataNProfile(stage, true);

            if (stage.points.length === 1) {
                for (let i = stageIdx + 1; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }
            }

            displayGlobalInfo();
        }

        redo() {
            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Remove event listeners on last point and last section
            for (const { target, type, handler } of stage.points[0].evtList)
                target.removeEventListener(type, handler);
            if (this.before.section != null)
                for (const { target, type, handler } of stage.sections[0].evtList)
                    target.removeEventListener(type, handler);

            // Delete first section and first point
            stage.points[0].marker.remove();
            stage.points.shift();
            if (this.before.section != null) {
                const sectDistBefore = stage.sections[0].sectionDist;
                this.before.routerProfile = stage.sections[0].routerProfile;
                stage.sections[0].polyline.remove();
                stage.sections.shift();
                stage.distance = stage.distance - sectDistBefore;
            }

            if (context.stageProfileControl && stage.points.length < 2 ) {
                removeStageMapNChartMarkers();

                removeStageProfileControl();
            } else if (context.stageProfileControl) {
                removeStageMapNChartMarkers();

                // Remove point from chart
                const chart = context.stageProfileChart;

                chart.setActiveElements([]);

                chart.tooltip.setActiveElements([], { x: 0, y: 0 });

                chart.update();
            }
      
            if (this.before.section != null) {
                // Update following point layout
                if (stage.points.length > 1)
                    stage.points[0].marker.setIcon(getStageEndIcon('red', stage.color, 'light'));
                else
                    stage.points[0].marker.setIcon(getStageStartEndIcon('purple', stage.color, 'light'));

                // Calculate/update stage ascent/descent
                [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);

                // Update information to be displayed about the stage
                updateStageDataNProfile(stage, true);

                displayGlobalInfo();
            } else {
                if (stage.infoPop)
                    stage.infoPop.remove();

                this.stageRemoved = true;

                stages.splice(stageIdx, 1);    // Delete stage

                setEnv4NonEdt(true);     // Exit edit mode

                context.editedStage = null;

                for (let i = stageIdx; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }

                displayGlobalInfo();
            }
        }
    }

    //--------------------------------------------------------
    // Reversible command to remove the last point of a stage
    //--------------------------------------------------------
    class DeleteLastPoint {
        constructor(stage, stageIdx, before, after) {
            this.stage    = stage;
            this.stageIdx = stageIdx;
            this.before = before;
            this.after = after;
            this.stageRemoved = false;
        }

        undo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (this.stageRemoved) {
                stages.splice(stageIdx, 0, stage);
                this.stageRemoved = false;
            }

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Restore last section and last point
            const newMarker = L.marker(this.before.point, {
                icon: getCircleIcon(stage.color, 'light'),
                pane: 'markerEditPane',
                draggable: true,
                autoPan: false,
                bubblingMouseEvents: true
            }).addTo(map);
            stage.points.push({ marker: newMarker, evtList: [] });
            setPoint4Edit(stageIdx, stage.points.length - 1);     // Set new point's layout and event listeners for edit mode

            if (this.before.section != null) {
                const newPolyline = L.polyline(this.before.section).addTo(map);
                stage.sections.push({ polyline: newPolyline, evtList: [] });
                let segmentDistsBefore = null;
                let sectionDistBefore = null;
                [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(this.before.section);
                stage.sections[stage.sections.length - 1].segmentDists = segmentDistsBefore;
                stage.sections[stage.sections.length - 1].sectionDist = sectionDistBefore;
                stage.sections[stage.sections.length - 1].routerProfile = this.before.routerProfile;
                stage.distance = stage.distance + sectionDistBefore;
                setSection4Edit(stageIdx, stage.sections.length - 1);
            }
            
            if (this.before.section != null) {
                // Update last point layout
                stage.points[stage.points.length - 1].marker.setIcon(getStageEndIcon('red', stage.color, 'light'));
                // Update preceding point layout
                if (stage.points.length > 2)
                    stage.points[stage.points.length - 2].marker.setIcon(getCircleIcon(stage.color, 'light'));
                else
                    stage.points[stage.points.length - 2].marker.setIcon(getStageStartIcon('green', stage.color, 'light'));
            } else 
                    stage.points[stage.points.length - 1].marker.setIcon(getStageStartEndIcon('purple', stage.color, 'light'));

            // Calculate/update stage ascent/descent
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);

            // Update information to be displayed about the stage
            updateStageDataNProfile(stage, true);

            if (stage.points.length === 1) {
                for (let i = stageIdx + 1; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }
            }

            displayGlobalInfo();
        }

        redo() {
            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Remove event listeners on last point and last section
            for (const { target, type, handler } of stage.points[stage.points.length - 1].evtList)
                target.removeEventListener(type, handler);
            if (this.before.section != null)
                for (const { target, type, handler } of stage.sections[stage.sections.length - 1].evtList)
                    target.removeEventListener(type, handler);

            // Delete last section and last point
            stage.points[stage.points.length - 1].marker.remove();
            stage.points.pop();
            if (this.before.section != null) {
                const sectDistBefore = stage.sections[stage.sections.length - 1].sectionDist;
                this.before.routerProfile = stage.sections[stage.sections.length - 1].routerProfile;
                stage.sections[stage.sections.length - 1].polyline.remove();
                stage.sections.pop();
                stage.distance = stage.distance - sectDistBefore;
            }
            
            if (context.stageProfileControl && stage.points.length < 2 ) {
                removeStageMapNChartMarkers();

                removeStageProfileControl();
            } else if (context.stageProfileControl) {
                removeStageMapNChartMarkers();

                // Remove point from chart
                const chart = context.stageProfileChart;

                chart.setActiveElements([]);

                chart.tooltip.setActiveElements([], { x: 0, y: 0 });

                chart.update();
            }
      
            if (this.before.section != null) {
                // Update preceding point layout
                if (stage.points.length > 1)
                    stage.points[stage.points.length - 1].marker.setIcon(getStageEndIcon('red', stage.color, 'light'));
                else
                    stage.points[stage.points.length - 1].marker.setIcon(getStageStartEndIcon('purple', stage.color, 'light'));

                // Calculate/update stage ascent/descent
                [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);

                // Update information to be displayed about the stage
                updateStageDataNProfile(stage, true);

                displayGlobalInfo();
            } else {
                if (stage.infoPop)
                    stage.infoPop.remove();

                this.stageRemoved = true;

                removeStageMapNChartMarkers();

                removeStageProfileControl();

                stages.splice(stageIdx, 1);    // Delete stage

                setEnv4NonEdt(true);     // Exit edit mode

                context.editedStage = null;

                for (let i = stageIdx; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }

                displayGlobalInfo();
            }
        }
    }

    //--------------------------------------
    // Reversible command to delete a stage
    //--------------------------------------
    class DeleteStage {
        constructor(stage, stageIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
        }

        undo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (context.editedStage != null)
                quitEditStage();
                
            stages.splice(stageIdx, 0, stage);

            // Restore stage's points
            stage.points.forEach(point => {
                const newMarker = L.marker(point.latlng, {
                    icon: getCircleIcon(stage.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
                point.marker = newMarker;
                point.evtList = [];
                delete point.latlng;
            });

            // Restore stage's sections
            stage.sections.forEach(section => {
                const newPolyline = L.polyline(section.latlngs)
                 .setStyle({ color: colors[stage.color].light })
                 .addTo(map);    // Create section
                section.polyline = newPolyline;
                section.evtList = [];
                delete section.latlngs;
            });

            setEnv4EdtStg(stageIdx);

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate/update ascent and descent for the stage
                  
            updateStageDataNProfile(stage, true);  // Update information to be displayed about the stage        

            if (stage.points.length > 0) {
                for (let i = stageIdx + 1; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }
            }

            displayGlobalInfo();

            context.editedStage = stageIdx;
        }

        redo() {
            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            //Delete all sections and all points
            if (stage.points) {
                for (const point of stage.points) {
                    point.latlng = point.marker.getLatLng();
                    point.marker.remove();
                    delete point.marker;
                    for (const { target, type, handler } of point.evtList)
                        target.removeEventListener(type, handler);
                    delete point.evtList;
                }
            }
            if (stage.sections) {
                for (const section of stage.sections) {
                    section.latlngs = section.polyline.getLatLngs();
                    section.polyline.remove();
                    delete section.polyline;
                    for (const { target, type, handler } of section.evtList)
                        target.removeEventListener(type, handler);
                    delete section.evtList;
                }
            }

            if (stage.infoPop)
                stage.infoPop.remove();

            if (context.stageProfileControl) {
                removeStageMapNChartMarkers();

                removeStageProfileControl();
            }

            stages.splice(stageIdx, 1);    // Delete stage

            setEnv4NonEdt(true);     // Exit edit status

            context.editedStage = null;

            for (let i = stageIdx; i < stages.length; i++) {
                updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
            }

            displayGlobalInfo();
        }
    }

    //--------------------------------------------------------------
    // Reversible command to remove a point when double clicking it
    //--------------------------------------------------------------
    class DoubleClickPoint2RemoveIt {
        constructor(stage, stageIdx, pointIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.pointIdx = pointIdx;
            this.before = before;
            this.after = after;
            this.stageRemoved = false;
        }

        undo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (this.stageRemoved) {
                stages.splice(stageIdx, 0, stage);
                this.stageRemoved = false;
            }

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Restore point
            const newMarker = L.marker(this.before.curPoint, {          // Create marker to represent the point on the map
                icon: getCircleIcon(stage.color, 'light'),
                pane: 'markerEditPane',
                draggable: true,
                autoPan: false,
                bubblingMouseEvents: true
            }).addTo(map);
            stage.points.splice(this.pointIdx, 0, { marker: newMarker, evtList: [] });   // Add point to stage

            setPoint4Edit(stageIdx, this.pointIdx);     // Set new point's layout and event listeners for edit mode

            // Adjust layout of previous and next points 
            if (this.pointIdx === 0) {
                if (stage.points.length > 2) {
                    stage.points[1].marker.setIcon(getCircleIcon(stage.color, 'light'));
                } else if (stage.points.length === 2) {
                    stage.points[1].marker.setIcon(getStageEndIcon('red', stage.color, 'light'));
                }
            } else if (this.pointIdx === stage.points.length - 1) {
                if (stage.points.length > 2) {
                    stage.points[stage.points.length - 2].marker.setIcon(getCircleIcon(stage.color, 'light'));
                } else if (stage.points.length === 2) {
                    stage.points[stage.points.length - 2].marker.setIcon(getStageStartIcon('green', stage.color, 'light'));
                }
            }
                
            // Restore sections before and after restored point
            if (this.before.prevSection != null) {
                if (stage.sections.length > this.pointIdx - 1) {
                    stage.sections[this.pointIdx - 1].polyline.setLatLngs(this.before.prevSection);    // Restore section to stag
                    let sectionDistAfter = stage.sections[this.pointIdx - 1].sectionDist; 
                    let segmentDistsBefore = null;
                    let sectionDistBefore = null;
                    [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(this.before.prevSection);
                    stage.sections[this.pointIdx - 1].segmentDists = segmentDistsBefore;
                    stage.sections[this.pointIdx - 1].sectionDist = sectionDistBefore;
                    stage.sections[this.pointIdx - 1].routerProfile = this.before.routerProfile;
                    stage.distance = stage.distance - sectionDistAfter + sectionDistBefore;
                } else {
                    const newPolyline = L.polyline(this.before.prevSection).addTo(map);    // Create polyline to represent section on the map                   
                    stage.sections.splice(this.pointIdx - 1, 0, {polyline: newPolyline, evtList:[]});    // Add section to stage
                    let segmentDistsBefore = null;
                    let sectionDistBefore = null;
                    [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(this.before.prevSection);
                    stage.sections[this.pointIdx - 1].segmentDists = segmentDistsBefore;
                    stage.sections[this.pointIdx - 1].sectionDist = sectionDistBefore;
                    stage.sections[this.pointIdx - 1].routerProfile = this.before.prevSectionRouterProfile
                    stage.distance = stage.distance + sectionDistBefore;

                    setSection4Edit(stageIdx, this.pointIdx - 1);    // Set new section's layout and event listeners for edit mode
                }
            }

            if (this.before.nextSection != null) {
                const newPolyline = L.polyline(this.before.nextSection).addTo(map);    // Create polyline to represent section on the map                   
                stage.sections.splice(this.pointIdx, 0, {polyline: newPolyline, evtList:[]});    // Add section to stage
                let segmentDistsBefore = null;
                let sectionDistBefore = null;
                [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(this.before.nextSection);
                stage.sections[this.pointIdx].segmentDists = segmentDistsBefore;
                stage.sections[this.pointIdx].sectionDist = sectionDistBefore;
                stage.sections[this.pointIdx].routerProfile = this.before.nextSectionRouterProfile
                stage.distance = stage.distance + sectionDistBefore;

                setSection4Edit(stageIdx, this.pointIdx);    // Set new section's layout and event listeners for edit mode
            }

            // Adjust previous point's and previous section's positions
            if (this.before.prevPoint != null) {
                stage.points[this.pointIdx - 1].marker.setLatLng(this.before.prevPoint);
                if (stage.sections[this.pointIdx - 2]) {
                    // Remove previous coordinates and replace with new ones
                    let latlngs = stage.sections[this.pointIdx - 2].polyline.getLatLngs()
                    latlngs[latlngs.length - 1] = this.before.prevPoint;
                    stage.sections[this.pointIdx - 2].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.pointIdx - 2].segmentDists;
                    const segDistBefore = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    const segDistAfter = segDists[segDists.length - 1];
                    segDists[segDists.length - 1] = segDistBefore;
                    stage.sections[this.pointIdx - 2].sectionDist = stage.sections[this.pointIdx - 2].sectionDist - segDistAfter + segDistBefore;
                    stage.distance = stage.distance - segDistAfter + segDistBefore;                
                }
            }
                        
            // Adjust next point's and next section's positions
            if (this.before.nextPoint != null) {
                stage.points[this.pointIdx + 1].marker.setLatLng(this.before.nextPoint);
                if (stage.sections[this.pointIdx + 1]) {
                    // Remove previous coordinates and replace with new ones
                    let latlngs = stage.sections[this.pointIdx + 1].polyline.getLatLngs()
                    latlngs[0] = this.before.nextPoint;
                    stage.sections[this.pointIdx + 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.pointIdx + 1].segmentDists;
                    const segDistBefore = haversine(latlngs[0], latlngs[1]);
                    const segDistAfter = segDists[0];
                    segDists[0] = segDistBefore;
                    stage.sections[this.sectionIdx + 2].sectionDist = stage.sections[this.pointIdx + 1].sectionDist - segDistAfter + segDistBefore;
                    stage.distance = stage.distance - segDistAfter + segDistBefore;
                }
            }

            // Calculate/update stage ascent/descent
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);
            
            // Update information to be displayed for the stage
            updateStageDataNProfile(stage, true);

            if (stage.points.length === 1) {
                for (let i = stageIdx + 1; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }
            }

            displayGlobalInfo();
        }

        redo() {
            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            let point = stage.points[this.pointIdx];  // Find out point

            // Adjust previous point's and previous section's positions
            if (this.after.prevPoint != null) {
                stage.points[this.pointIdx - 1].marker.setLatLng(this.after.prevPoint);
                if (stage.sections[this.pointIdx - 2]) {
                    // Remove previous coordinates and replace with new ones
                    let latlngs = stage.sections[this.pointIdx - 2].polyline.getLatLngs()
                    latlngs[latlngs.length - 1] = this.after.prevPoint;
                    stage.sections[this.pointIdx - 2].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.pointIdx - 2].segmentDists;
                    const segDistBefore = segDists[segDists.length - 1];
                    const segDistAfter = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    segDists[segDists.length - 1] = segDistAfter;
                    stage.sections[this.pointIdx - 2].sectionDist = stage.sections[this.pointIdx - 2].sectionDist - segDistBefore + segDistAfter;
                    stage.distance = stage.distance - segDistBefore + segDistAfter;
                }
            }

            // Adjust next point's and next section's positions
            if (this.after.nextPoint != null) {
                stage.points[this.pointIdx + 1].marker.setLatLng(this.after.nextPoint);
                if (stage.sections[this.pointIdx + 1]) {
                    // Remove previous coordinates and replace with new ones
                    let latlngs = stage.sections[this.pointIdx + 1].polyline.getLatLngs()
                    latlngs[0] = this.after.nextPoint;
                    stage.sections[this.pointIdx + 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.pointIdx + 1].segmentDists;
                    const segDistBefore = segDists[0];
                    const segDistAfter = haversine(latlngs[0], latlngs[1]);
                    segDists[0] = segDistAfter;
                    stage.sections[this.pointIdx + 1].sectionDist = stage.sections[this.pointIdx + 1].sectionDist - segDistBefore + segDistAfter;
                    stage.distance = stage.distance - segDistBefore + segDistAfter;
                }
            }

            // Remove event listeners on point and following section
            if (this.before.nextSection != null) {
                for (const { target, type, handler } of stage.sections[this.pointIdx].evtList)
                    target.removeEventListener(type, handler);
            }
            for (const { target, type, handler } of point.evtList)
                target.removeEventListener(type, handler);

            // Remove point
            stage.points[this.pointIdx].marker.remove();
            stage.points.splice(this.pointIdx, 1);

            // Adjust layout of previous and next points 
            if (this.before.prevSection === null && stage.points.length > 1) {
                stage.points[0].marker.setIcon(getStageStartIcon('green', stage.color, 'light'));
            } else if (this.before.nextSection === null && stage.points.length > 1) {
                stage.points[stage.points.length - 1].marker.setIcon(getStageEndIcon('red', stage.color, 'light'));
            } else if (stage.points.length === 1) {
                stage.points[stage.points.length - 1].marker.setIcon(getStageStartEndIcon('purple', stage.color, 'light'));
            }
                
            // Remove preceding and following sections and replace them with a single section
            if (this.before.nextSection != null) {
                this.before.nextSectionRouterProfile = stage.sections[this.pointIdx].routerProfile;
                const sectionDistBefore = stage.sections[this.pointIdx].sectionDist;
                stage.sections[this.pointIdx].polyline.remove();
                stage.sections.splice(this.pointIdx, 1);
                stage.distance = stage.distance - sectionDistBefore;
            }
            if (this.before.prevSection != null && this.before.nextSection != null) {
                this.before.prevSectionRouterProfile = stage.sections[this.pointIdx - 1].routerProfile;
                const sectionDistBefore = stage.sections[this.pointIdx - 1].sectionDist;
                stage.sections[this.pointIdx - 1].polyline.setLatLngs(this.after.newSection);
                let segmentDistsAfter = null;
                let sectionDistAfter = null;
                [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.newSection);
                stage.sections[this.pointIdx - 1].segmentDists = segmentDistsAfter;
                stage.sections[this.pointIdx - 1].sectionDist = sectionDistAfter;
                stage.sections[this.pointIdx - 1].routerProfile = context.routerProfile;
                stage.distance = stage.distance - sectionDistBefore + sectionDistAfter;
            } else if (this.before.prevSection != null) {
                const sectionDistBefore = stage.sections[this.pointIdx - 1].sectionDist;
                stage.sections[this.pointIdx - 1].polyline.remove();
                stage.sections.splice(this.pointIdx - 1, 1);
                stage.distance = stage.distance - sectionDistBefore;
            }
            if (this.before.prevSection === null && this.before.nextSection === null) {
                // Remove information popup
                if (stage.infoPop)
                    stage.infoPop.remove();

                stages.splice(stageIdx, 1);

                this.stageRemoved = true;

                context.editedStage = null;

                // Set environment to non edit mode
                setEnv4NonEdt(true);

                for (let i = stageIdx; i < stages.length; i++) {
                    updateStageDataNProfile(stages[i], false);  // Update information to be displayed about the stage
                }

                displayGlobalInfo();

                return;
            }

            if (context.stageProfileControl && stage.points.length < 2 ) {
                removeStageMapNChartMarkers();

                removeStageProfileControl();
            } else if (context.stageProfileControl) {
                removeStageMapNChartMarkers();
            }

            // Calculate/update stage ascent/descent
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);
            
            // Update information to be displayed for the stage
            updateStageDataNProfile(stage, true);

            displayGlobalInfo();
        }
    }

    //-------------------------------------------------------------------------
    // Reversible command to remove an interest place when double clicking it
    //-------------------------------------------------------------------------
    class DoubleClickIntPl2RemoveIt {
        constructor(intPl, intPlIdx, before, after) {
            this.intPl = intPl;
            this.intPlIdx = intPlIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            // Create marker to represent the interest place on the map
            const newMarker = L.marker(this.before.point, { 
                icon: getInterestPlaceIcon(this.before.color, 'light'), 
                pane: 'markerEditPane', 
                draggable: true, 
                autoPan: false, 
                bubblingMouseEvents: true 
            }).addTo(map);
            interestPlaces.push({ name: this.before.name, color: this.before.color, marker: newMarker, infoPop: this.before.infoPop, evtList: [] });   // Add interest place to list

            setEnv4EdtIntPl(interestPlaces.length - 1);     // Set interest place's layout and event listeners for edit mode

            updateIntPlData(interestPlaces[interestPlaces.length - 1], true);

            this.intPl = interestPlaces[interestPlaces.length - 1];
            this.intPlIdx = interestPlaces.length - 1;
        }

        redo() {
            // Find out stage
            const intPl = this.intPl;

            const intPlIdx = this.intPlIdx;

            if (intPlIdx != context.editedIntPl) {
                quitEditStage();

                setEnv4EdtIntPl(intPlIdx);
            }

            // Remove event listeners on interest place
            for (const { target, type, handler } of intPl.evtList)
                target.removeEventListener(type, handler);

            // Remove interest place
            intPl.marker.remove();
            if (intPl.infoPop)
                intPl.infoPop.remove();
            interestPlaces.splice(intPlIdx, 1);

            this.intPlRemoved = true;

            context.editedIntPl = null;

            // Set environment to non edit mode
            setEnv4NonEdt(true);
        }
    }

    //------------------------------------------------------------------------
    // Reversible command to insert a point when double-clicking on a section
    //------------------------------------------------------------------------
    class DoubleClickSection2InsertPoint {
        constructor(stage, stageIdx, sectionIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.sectionIdx = sectionIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            let section = stage[this.sectionIdx];   // Find out section

            // Remove marker
            for (const { target, type, handler } of stage.points[this.sectionIdx + 1].evtList)    // Remove event listeners
                target.removeEventListener(type, handler);
            stage.points[this.sectionIdx + 1].marker.remove();
            stage.points.splice(this.sectionIdx + 1, 1);   // Remove point from stage

            // Remove section
            for (const { target, type, handler } of stage.sections[this.sectionIdx + 1].evtList)    // Remove event listeners
                target.removeEventListener(type, handler);
            
            stage.sections[this.sectionIdx + 1].polyline.remove();
            stage.sections.splice(this.sectionIdx + 1, 1);   // Remove section from stage
        
            // Restore previous section
            stage.sections[this.sectionIdx].polyline.setLatLngs(this.before.sectionPoints);
            let segmentDistsBefore = null;
            let sectionDistBefore = null;
            [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(this.before.sectionPoints);
            stage.sections[this.sectionIdx].segmentDists = segmentDistsBefore;
            stage.sections[this.sectionIdx].sectionDist = sectionDistBefore;
            
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate/update ascent and descent for the stage
                  
            updateStageDataNProfile(stage, true);  // Update information to be displayed about the stage        

            displayGlobalInfo();
        }

        redo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            let section = stage.sections[this.sectionIdx];  // Find out section

            const latlngs1 = this.before.sectionPoints.slice(0, this.after.prevPointIdx + 1);     // Retrieve the points before the closest point (including it)
            latlngs1.push(this.after.newPoint);  // Add the clicked point
            const latlngs2 = [this.after.newPoint].concat(this.before.sectionPoints.slice(this.after.prevPointIdx + 1)); // Retrieve the point after the closest points and concat the clicked point at the beginning
            section.polyline.setLatLngs(latlngs1);   // Update the section with the points before and up to the clicked point
            let segmentDistsAfter = null;
            let sectionDistAfter = null;
            [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(latlngs1);
            section.segmentDists = segmentDistsAfter;
            section.sectionDist = sectionDistAfter;

            // Insert a new section with the clicked point and the points after it                
            stage.sections.splice(this.sectionIdx + 1, 0, {polyline: L.polyline(latlngs2).addTo(map), evtList: []});
            [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(latlngs2);
            stage.sections[this.sectionIdx + 1].segmentDists = segmentDistsAfter;
            stage.sections[this.sectionIdx + 1].sectionDist = sectionDistAfter;
            stage.sections[this.sectionIdx + 1].routerProfile = section.routerProfile;

            setSection4Edit(stageIdx, this.sectionIdx + 1);    // Set new section's layout and event listeners for edit mode
                        
            const newMarker2 = L.marker(this.after.newPoint, {          // Create circle marker for the new point
                icon: getCircleIcon(stage.color, 'light'),
                pane: 'markerEditPane',
                draggable: true,
                autoPan: false,
                bubblingMouseEvents: true
            }).addTo(map);
            stage.points.splice(this.sectionIdx + 1, 0, {marker: newMarker2, evtList: []});   // Add new point to stage points

            setPoint4Edit(stageIdx, this.sectionIdx + 1);   // Set new point's layout and event listeners for edit mode

            // Update stage information to be displayed in popup and show it (if selected)
            updateStageDataNProfile(stage, true);

            displayGlobalInfo();
        }
    }

    //------------------------------------------------------------------
    // Reversible command to move a point when dragging and dropping it
    //------------------------------------------------------------------
    class DragNDropPoint2MoveIt {
        constructor(stage, stageIdx, pointIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.pointIdx = pointIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Find out point
            let point = stage.points[this.pointIdx];  // Find out point

            // Restore point
            point.marker.setLatLng(this.before.point);
            
            // Restore sections before and after restored point
            if (this.before.prevSection != null) {
                stage.sections[this.pointIdx - 1].polyline.setLatLngs(this.before.prevSection);
                let sectionDistAfter = stage.sections[this.pointIdx - 1].sectionDist; 
                let segmentDistsBefore = null;
                let sectionDistBefore = null;
                [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(this.before.prevSection);
                stage.sections[this.pointIdx - 1].segmentDists = segmentDistsBefore;
                stage.sections[this.pointIdx - 1].sectionDist = sectionDistBefore;
                stage.sections[this.pointIdx - 1].routerProfile = this.before.routerProfilePrev;
                stage.distance = stage.distance - sectionDistAfter + sectionDistBefore;
            }

            if (this.before.nextSection != null) {
                stage.sections[this.pointIdx].polyline.setLatLngs(this.before.nextSection);
                let sectionDistAfter = stage.sections[this.pointIdx].sectionDist; 
                let segmentDistsBefore = null;
                let sectionDistBefore = null;
                [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(this.before.nextSection);
                stage.sections[this.pointIdx].segmentDists = segmentDistsBefore;
                stage.sections[this.pointIdx].sectionDist = sectionDistBefore;
                stage.sections[this.pointIdx].routerProfile = this.before.routerProfileNext;
                stage.distance = stage.distance - sectionDistAfter + sectionDistBefore;
            }

            // Adjust previous point's and previous section's positions
            if (this.before.prevPoint != null) {
                stage.points[this.pointIdx - 1].marker.setLatLng(this.before.prevPoint);
                if (stage.sections[this.pointIdx - 2]) {
                    // Remove previous coordinates and replace with new ones
                    let latlngs = stage.sections[this.pointIdx - 2].polyline.getLatLngs()
                    latlngs[latlngs.length - 1] = this.before.prevPoint;
                    stage.sections[this.pointIdx - 2].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.pointIdx - 2].segmentDists;
                    const segDistBefore = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    const segDistAfter = segDists[segDists.length - 1];
                    segDists[segDists.length - 1] = segDistBefore;
                    stage.sections[this.pointIdx - 2].sectionDist = stage.sections[this.pointIdx - 2].sectionDist - segDistAfter + segDistBefore;
                    stage.distance = stage.distance - segDistAfter + segDistBefore;                
                }
            }
                        
            // Adjust next point's and next section's positions
            if (this.before.nextPoint != null) {
                stage.points[this.pointIdx + 1].marker.setLatLng(this.before.nextPoint);
                if (stage.sections[this.pointIdx + 1]) {
                    // Remove previous coordinates and replace with new ones
                    let latlngs = stage.sections[this.pointIdx + 1].polyline.getLatLngs()
                    latlngs[0] = this.before.nextPoint;
                    stage.sections[this.pointIdx + 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.pointIdx + 1].segmentDists;
                    const segDistBefore = haversine(latlngs[0], latlngs[1]);
                    const segDistAfter = segDists[0];
                    segDists[0] = segDistBefore;
                    stage.sections[this.pointIdx + 1].sectionDist = stage.sections[this.pointIdx + 1].sectionDist - segDistAfter + segDistBefore;
                    stage.distance = stage.distance - segDistAfter + segDistBefore;
                }
            }

            removeStageMapNChartMarkers();
            
            // Calculate/update stage ascent/descent
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);
            
            // Update information to be displayed for the stage
            updateStageDataNProfile(stage, true);

            displayGlobalInfo();
        }

        redo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Find out point
            let point = stage.points[this.pointIdx];  // Find out point

            // Adjust previous point's and previous section's positions
            if (this.after.prevPoint != null) {
                stage.points[this.pointIdx - 1].marker.setLatLng(this.after.prevPoint);
                if (stage.sections[this.pointIdx - 2]) {
                    // Remove previous coordinates and replace with new ones
                    let latlngs = stage.sections[this.pointIdx - 2].polyline.getLatLngs()
                    latlngs[latlngs.length - 1] = this.after.prevPoint;
                    stage.sections[this.pointIdx - 2].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.pointIdx - 2].segmentDists;
                    const segDistBefore = segDists[segDists.length - 1];
                    const segDistAfter = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    segDists[segDists.length - 1] = segDistAfter;
                    stage.sections[this.pointIdx - 2].sectionDist = stage.sections[this.pointIdx - 2].sectionDist - segDistBefore + segDistAfter;
                    stage.distance = stage.distance - segDistBefore + segDistAfter;
                }
            }
                        
            // Adjust next point's and next section's positions
            if (this.after.nextPoint != null) {
                stage.points[this.pointIdx + 1].marker.setLatLng(this.after.nextPoint);
                if (stage.sections[this.pointIdx + 1]) {
                    // Remove previous coordinates and replace with new ones
                    let latlngs = stage.sections[this.pointIdx + 1].polyline.getLatLngs()
                    latlngs[0] = this.after.nextPoint;
                    stage.sections[this.pointIdx + 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.pointIdx + 1].segmentDists;
                    const segDistBefore = segDists[0];
                    const segDistAfter = haversine(latlngs[0], latlngs[1]);
                    segDists[0] = segDistAfter;
                    stage.sections[this.pointIdx + 1].sectionDist = stage.sections[this.pointIdx + 1].sectionDist - segDistBefore + segDistAfter;
                    stage.distance = stage.distance - segDistBefore + segDistAfter;
                }
            }

            // Change point's position
            point.marker.setLatLng(this.after.point);

            // Change preceding and following sections
            if (this.before.prevSection != null) {
                this.before.routerProfilePrev = stage.sections[this.pointIdx - 1].routerProfile;               
                stage.sections[this.pointIdx - 1].polyline.setLatLngs(this.after.prevSection).setStyle({ dashArray: null });
                let sectionDistBefore = stage.sections[this.pointIdx - 1].sectionDist; 
                let segmentDistsAfter = null;
                let sectionDistAfter = null;
                [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.prevSection);
                stage.sections[this.pointIdx - 1].segmentDists = segmentDistsAfter;
                stage.sections[this.pointIdx - 1].sectionDist = sectionDistAfter;
                stage.sections[this.pointIdx - 1].routerProfile = context.routerProfile;
                stage.distance = stage.distance - sectionDistBefore + sectionDistAfter;
            }

            if (this.before.nextSection != null) {
                this.before.routerProfileNext = stage.sections[this.pointIdx].routerProfile;               
                stage.sections[this.pointIdx].polyline.setLatLngs(this.after.nextSection).setStyle({ dashArray: null });
                let sectionDistBefore = stage.sections[this.pointIdx].sectionDist; 
                let segmentDistsAfter = null;
                let sectionDistAfter = null;
                [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.nextSection);
                stage.sections[this.pointIdx].segmentDists = segmentDistsAfter;
                stage.sections[this.pointIdx].sectionDist = sectionDistAfter;
                stage.sections[this.pointIdx].routerProfile = context.routerProfile;
                stage.distance = stage.distance - sectionDistBefore + sectionDistAfter;
            }

            removeStageMapNChartMarkers();
            
            // Calculate/update stage ascent/descent
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);
            
            // Update information to be displayed for the stage
            updateStageDataNProfile(stage, true);

            displayGlobalInfo();
        }
    }

    //-----------------------------------------------------------------------------
    // Reversible command to move an interest place when dragging and dropping it
    //-----------------------------------------------------------------------------
    class DragNDropIntPl2MoveIt {
        constructor(intPl, intPlIdx, before, after) {
            this.intPl = intPl;
            this.intPlIdx = intPlIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            const intPl = this.intPl;

            const intPlIdx = this.intPlIdx;

            if (intPlIdx != context.editedIntPl) {
                quitEditIntPl();

                setEnv4EdtIntPl(intPlIdx);
            }

            // Restore point
            intPl.marker.setLatLng(this.before.point);
            
            // Update information to be displayed for the stage
            updateIntPlData(intPl, true);
        }

        redo() {
            const intPl = this.intPl;

            const intPlIdx = this.intPlIdx;

            if (intPlIdx != context.editedIntPl) {
                quitEditIntPl();

                setEnv4EdtIntPl(intPlIdx);
            }

            // Change point's position
            intPl.marker.setLatLng(this.after.point);

            // Update information to be displayed for the interest place
            updateIntPlData(intPl, true);
        }
    }

    //-------------------------------------------------------------------------------------
    // Reversible command to break a polyline and add a point when dragging and dropping it
    //--------------------------------------------------------------------------------------
    class DragNDropSection2BreakIt {
        constructor(stage, stageIdx, sectionIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.sectionIdx = sectionIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            let section = stage.sections[this.sectionIdx];   // Find out section

            // Adjust previous point's and previous section's positions
            if (this.before.prevPoint !== null & this.after.prevPoint !== null) {
                stage.points[this.sectionIdx].marker.setLatLng(this.before.prevPoint);
                if (stage.sections[this.sectionIdx - 1]) {
                    let latlngs = stage.sections[this.sectionIdx - 1].polyline.getLatLngs()
                    latlngs[latlngs.length - 1] = this.before.prevPoint;
                    stage.sections[this.sectionIdx - 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.sectionIdx - 1].segmentDists;
                    const segDistBefore = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    const segDistAfter = segDists[segDists.length - 1];
                    segDists[segDists.length - 1] = segDistBefore;
                    stage.sections[this.sectionIdx - 1].sectionDist = stage.sections[this.sectionIdx - 1].sectionDist - segDistAfter + segDistBefore;
                    stage.distance = stage.distance - segDistAfter + segDistBefore;                
                }
            }

            // Adjust next point's and next section's positions
            if (this.before.nextPoint !== null && this.before.nextPoint !== null) {
                stage.points[this.sectionIdx + 2].marker.setLatLng(this.before.nextPoint);
                if (stage.sections[this.sectionIdx + 2]) {
                    let latlngs = stage.sections[this.sectionIdx + 2].polyline.getLatLngs()
                    latlngs[0] = this.before.nextPoint;
                    stage.sections[this.sectionIdx + 2].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.sectionIdx + 2].segmentDists;
                    const segDistBefore = haversine(latlngs[0], latlngs[1]);
                    const segDistAfter = segDists[0];
                    segDists[0] = segDistBefore;
                    stage.sections[this.sectionIdx + 2].sectionDist = stage.sections[this.sectionIdx + 2].sectionDist - segDistAfter + segDistBefore;
                    stage.distance = stage.distance - segDistAfter + segDistBefore;
                }
            }

            // Update the section with the points before and up to the clicked point
            section.polyline.setLatLngs(this.before.section);
            let sectionDistAfter = section.sectionDist; 
            let segmentDistsBefore = null;
            let sectionDistBefore = null;
            [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(this.before.section);
            section.segmentDists = segmentDistsBefore;
            section.sectionDist = sectionDistBefore;
            section.routerProfile = this.before.routerProfile;
            stage.distance = stage.distance - sectionDistAfter + sectionDistBefore;

            // Remove next section
            for (const { target, type, handler } of stage.sections[this.sectionIdx + 1].evtList)    // Remove event listeners
                target.removeEventListener(type, handler);
            stage.sections[this.sectionIdx + 1].polyline.remove();
            sectionDistAfter = stage.sections[this.sectionIdx + 1].sectionDist;                
            stage.sections.splice(this.sectionIdx + 1, 1);
            stage.distance = stage.distance - sectionDistAfter;

            for (const { target, type, handler } of stage.points[this.sectionIdx + 1].evtList)    // Remove event listeners
                target.removeEventListener(type, handler);
            stage.points[this.sectionIdx + 1].marker.remove();
            stage.points.splice(this.sectionIdx + 1, 1);   // Remove point from stage points

            removeStageMapNChartMarkers();
            
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate/update ascent and descent for the stage
                  
            updateStageDataNProfile(stage, true);  // Update information to be displayed about the stage     

            displayGlobalInfo();
        }

        redo() {
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            let section = stage.sections[this.sectionIdx];  // Find out section
    
            // Update the section with the points before and up to the clicked point
            this.before.routerProfile = section.routerProfile;               
            section.polyline.setLatLngs(this.after.prevSection).setStyle({ dashArray: null });    // Update the section with the points before and up to the clicked point
            let sectionDistBefore = section.sectionDist; 
            let segmentDistsAfter = null;
            let sectionDistAfter = null;
            [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.prevSection);
            section.segmentDists = segmentDistsAfter;
            section.sectionDist = sectionDistAfter;
            section.routerProfile = context.routerProfile;
            //console.log("stageDistance init: " + stage.distance);
            stage.distance = stage.distance - sectionDistBefore + sectionDistAfter;
            //console.log("sectionDist1Before: " + sectionDistBefore);
            //console.log("sectionDist1After: " + sectionDistAfter);
            //console.log("stageDistance middle: " + stage.distance);
            
            // Insert a new section with the clicked point and the points after it
            const newPolyline = L.polyline(this.after.nextSection).addTo(map);
            stage.sections.splice(this.sectionIdx + 1, 0, {polyline: newPolyline, evtList: []});
            section = stage.sections[this.sectionIdx + 1];
            segmentDistsAfter = null;
            sectionDistAfter = null;
            [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(this.after.nextSection);
            section.segmentDists = segmentDistsAfter;
            section.sectionDist = sectionDistAfter;
            section.routerProfile = context.routerProfile; 
            stage.distance = stage.distance + sectionDistAfter;
            //console.log("sectionDist2After: " + sectionDistAfter);
            //console.log("stageDistance end: " + stage.distance);

            setSection4Edit(stageIdx, this.sectionIdx + 1);    // Set new section's layout and event listeners for edit mode
                        
            const newMarker = L.marker(this.after.point, {          // Create circle marker for the new point
                icon: getCircleIcon(stage.color, 'light'),
                pane: 'markerEditPane',
                draggable: true,
                autoPan: false,
                bubblingMouseEvents: true
            }).addTo(map);
            stage.points.splice(this.sectionIdx + 1, 0, {marker: newMarker, evtList: []});   // Add new point to stage points

            setPoint4Edit(stageIdx, this.sectionIdx + 1);   // Set new point's layout and event listeners for edit mode

            // Adjust previous point's and previous section's positions
            if (this.before.prevPoint !== null && this.after.prevPoint !== null) {
                stage.points[this.sectionIdx].marker.setLatLng(this.after.prevPoint);
                if (stage.sections[this.sectionIdx - 1]) {
                    let latlngs = stage.sections[this.sectionIdx - 1].polyline.getLatLngs()
                    latlngs[latlngs.length - 1] = this.after.prevPoint;
                    stage.sections[this.sectionIdx - 1].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.sectionIdx - 1].segmentDists;
                    const segDistBefore = segDists[segDists.length - 1];
                    const segDistAfter = haversine(latlngs[latlngs.length - 2], latlngs[latlngs.length - 1]);
                    segDists[segDists.length - 1] = segDistAfter;
                    stage.sections[this.sectionIdx - 1].sectionDist = stage.sections[this.sectionIdx - 1].sectionDist - segDistBefore + segDistAfter;
                    stage.distance = stage.distance - segDistBefore + segDistAfter;
                }
            }

            // Adjust next point's and next section's positions
            if (this.before.nextPoint !== null && this.after.nextPoint !== null) {
                stage.points[this.sectionIdx + 2].marker.setLatLng(this.after.nextPoint);
                if (stage.sections[this.sectionIdx + 2]) {
                    let latlngs = stage.sections[this.sectionIdx + 2].polyline.getLatLngs()
                    latlngs.shift();
                    latlngs[0] = this.after.nextPoint;
                    stage.sections[this.sectionIdx + 2].polyline.setLatLngs(latlngs);
                    const segDists = stage.sections[this.sectionIdx + 2].segmentDists;
                    const segDistBefore = segDists[0];
                    const segDistAfter = haversine(latlngs[0], latlngs[1]);
                    segDists[0] = segDistAfter;
                    stage.sections[this.sectionIdx + 2].sectionDist = stage.sections[this.sectionIdx + 2].sectionDist - segDistBefore + segDistAfter;
                    stage.distance = stage.distance - segDistBefore + segDistAfter;
                }
            }

            removeStageMapNChartMarkers();
            
            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate/update ascent and descent for the stage
                  
            updateStageDataNProfile(stage, true);  // Update information to be displayed about the stage     

            displayGlobalInfo();
        }
    }

    //------------------------------------
    // Reversible command to import route
    //------------------------------------
    class ImportRoute {
        constructor(before, after) {
            this.before = before;
            this.after = after;
            this.importedStagesNb = 0;
            this.importedStagesFirstPos = null;
            this.importedInterestPlacesNb = 0;
            this.importedInterestPlacesFirstPos = null;
        }

        undo() {
            // Process stages
            if (this.importedStagesFirstPos + this.importedStagesNb > stages.length)
                this.importedStagesFirstPos--;      // In the case that an empty stage has been removed before the imported stage

            const importedStagesLastPos = this.importedStagesFirstPos + this.importedStagesNb - 1;
            for (let i = this.importedStagesFirstPos; i <= importedStagesLastPos; i++) {        // Iterate over the imported stages
                const stage = stages[i];
                // Remove event listeners on all sections and all points
                for (const point of stage.points)
                    if (point.evlist)
                        for (const { target, type, handler } of point.evtList)
                            target.removeEventListener(type, handler);
                if (stage.sections) {
                    for (const section of stage.sections)
                        if (section.evlist)
                            for (const { target, type, handler } of section.evtList)
                                target.removeEventListener(type, handler);
                }
                
                //Delete all sections and all points
                for (const point of stage.points) {
                    if (point.marker) {
                        point.latlng = point.marker.getLatLng();
                        point.marker.remove();
                        delete point.marker;
                    }
                    if (point.evList)
                        delete point.evtList;
                }
                if (stage.sections) {
                    for (const section of stage.sections) {
                        if (section.polyline) {
                            section.latlngs = section.polyline.getLatLngs();
                            section.polyline.remove();
                            delete section.polyline;
                        }
                        if (section.evList)
                            delete section.evtList;
                    }
                }

                if (stage.infoPop)      // Remove stage's information popup
                    stage.infoPop.remove();
            };

            const movedStages = stages.splice(this.importedStagesFirstPos, this.importedStagesNb);    // Remove imported stages from "stages"
            this.after.importedStages.push(...movedStages);     // Add them to backup
                        
            displayGlobalInfo();

            if (context.stageNRouteProfileDisplayed && context.editedStage === null && context.editedIntPl === null) {
                if (stages.length > 0)
                    displayRouteProfile();
                else {
                    removeRouteMapNChartMarkers();

                    removeRouteProfileControl();
                }
            }

            // Process interest places
            if (this.importedInterestPlacesFirstPos + this.importedInterestPlacesNb > interestPlaces.length)
                this.importedInterestPlacesFirstPos--;      // In the case that an empty stage has been removed before the imported stage

            const importedInterestPlacesLastPos = this.importedInterestPlacesFirstPos + this.importedInterestPlacesNb - 1;
            for (let i = this.importedInterestPlacesFirstPos; i <= importedInterestPlacesLastPos; i++) {        // Iterate over the imported stages
                const intPl = interestPlaces[i];
                // Remove event listeners
                for (const { target, type, handler } of intPl.evtList)
                    target.removeEventListener(type, handler);
                
                //Delete interest place
                intPl.latlng = intPl.marker.getLatLng();
                intPl.marker.remove();
                delete intPl.marker;
                delete intPl.evtList;

                if (intPl.infoPop)      // Remove interest place's information popup
                    intPl.infoPop.remove();
            };

            const movedInterestPlaces = interestPlaces.splice(this.importedInterestPlacesFirstPos, this.importedInterestPlacesNb);    // Remove imported stages from "stages"
            this.after.importedInterestPlaces.push(...movedInterestPlaces);     // Add them to backup
        }

        redo() {
            // Process stages
            this.importedStagesFirstPos = stages.length;
            stages.push(...this.after.importedStages);  // Restore stages from backup
            this.after.importedStages.length = 0;   // Clear backup

            // Add imported stages to "stages" and to map
            for (let i = this.importedStagesFirstPos; i < stages.length; i++) {
                const stage = stages[i];
                // Restore stage's points
                stage.points.forEach(point => {
                    const newMarker = L.marker(point.latlng, {
                        icon: getCircleIcon(stage.color, 'light'),
                        pane: 'markerEditPane',
                        draggable: true,
                        autoPan: false,
                        bubblingMouseEvents: true
                    }).addTo(map);
                    point.marker = newMarker;
                    if (context.hideNonEdited && context.editedStage !== null)
                        point.marker.remove();

                    point.evtList = [];
                    delete point.latlng;
                });

                // Restore stage's sections
                stage.sections.forEach(section => {
                    const newPolyline = L.polyline(section.latlngs).addTo(map);    // Create section
                    newPolyline.setStyle({ color: colors[stage.color].deep });
                    section.polyline = newPolyline;
                    if (context.hideNonEdited && context.editedStage !== null)
                        section.polyline.remove();
                    section.evtList = [];
                    delete section.latlngs;
                });

                // Calculate stage ascent and descent if not found in GPX file
                if (stage.ascent === null || Number.isNaN(stage.ascent) || stage.descent === null || Number.isNaN(stage.descent))
                    [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);

                setStg4NonEdt(i, false);   // Set stage to non edit mode

                updateStageDataNProfile(stage, false);     // Update stage's information popup                
            };
            
            displayGlobalInfo();

            if (context.editedStage === null && context.editedIntPl === null && context.stageNRouteProfileDisplayed) {
                if (stages.length > 0)
                    displayRouteProfile();
                else {
                    removeRouteMapNChartMarkers();

                    removeRouteProfileControl();
                }
            }
            
            this.importedStagesNb = stages.length - this.importedStagesFirstPos;

            // Process interest places
            this.importedInterestPlacesFirstPos = interestPlaces.length;
            interestPlaces.push(...this.after.importedInterestPlaces);  // Restore interest places from backup
            this.after.importedInterestPlaces.length = 0;   // Clear backup

            // Add imported interest places to "interestPlaces" and to map
            for (let i = this.importedInterestPlacesFirstPos; i < interestPlaces.length; i++) {
                const intPl = interestPlaces[i];

                const newMarker = L.marker(intPl.latlng, {
                    icon: getInterestPlaceIcon(intPl.color, 'deep'),
                    pane: 'markerEditPane',
                    draggable: false,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
                intPl.marker = newMarker;
                intPl.infoPop = null;
                intPl.evtList = [];
                delete intPl.latlng;

                setIntPl4NonEdt(i);   // Set interest place to non edit mode

                updateIntPlData(intPl, false);     // Update interest places information popup                
            };
            this.importedInterestPlacesNb = interestPlaces.length - this.importedInterestPlacesFirstPos;
        }
    }

     //----------------------------------------------
    // Reversible command to remove the whole route
    //----------------------------------------------
    class ResetRoute {
        constructor(before, after) {
            this.before = before;
            this.after = after;
        }

        undo() {
            // Restore stages from backup
            stages.push(...this.before.stages);
            this.before.stages.length = 0;

            stages.forEach((stage, i) => {
                // Restore stage's points
                stage.points.forEach(point => {
                    const newMarker = L.marker(point.latlng, {
                        icon: getCircleIcon(stage.color, 'light'),
                        pane: 'markerEditPane',
                        draggable: true,
                        autoPan: false,
                        bubblingMouseEvents: true
                    }).addTo(map);
                    point.marker = newMarker;
                    point.evtList = [];
                    delete point.latlng;
                });

                // Restore stage's sections
                stage.sections.forEach(section => {
                    const newPolyline = L.polyline(section.latlngs).addTo(map);    // Create section
                    section.polyline = newPolyline;
                    section.evtList = [];
                    delete section.latlngs;
                });

                setStg4NonEdt(i, false);

                updateStageDataNProfile(stage, false);
            });
            
            // Restore interest places from backup
            interestPlaces.push(...this.before.interestPlaces);
            this.before.interestPlaces.length = 0;

            interestPlaces.forEach((intPl, i) => {
                // Restore marker
                const newMarker = L.marker(intPl.latlng, {
                    icon: getInterestPlaceIcon(intPl.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
                intPl.marker = newMarker;
                intPl.evtList = [];
                delete intPl.latlng; 

                setIntPl4NonEdt(i);

                updateIntPlData(intPl, false);
            });
            
            displayGlobalInfo();

            setEnv4NonEdt(true);
        }

        redo() {
            stages.forEach(stage => {
                // Remove event listeners on all sections and all points
                for (const point of stage.points)
                    if (point.evList)
                        for (const { target, type, handler } of point.evtList)
                            target.removeEventListener(type, handler);
                if (stage.sections) {
                    for (const section of stage.sections)
                        if (section.evList)
                            for (const { target, type, handler } of section.evtList)
                                target.removeEventListener(type, handler);
                }
                
                //Delete all sections and all points
                for (const point of stage.points) {
                    if (point.marker) {
                        point.latlng = point.marker.getLatLng();
                        point.marker.remove();
                        delete point.marker;
                    }
                    if (point.evList)
                        delete point.evtList;
                }
                if (stage.sections) {
                    for (const section of stage.sections) {
                        if (section.polyline) {
                            section.latlngs = section.polyline.getLatLngs();
                            section.polyline.remove();
                            delete section.polyline;
                        }
                        if (section.evList)
                            delete section.evtList;
                    }
                }

                if (stage.infoPop)
                    stage.infoPop.remove();
            });

            this.before.stages.push(...stages);
            stages.length = 0;

            interestPlaces.forEach(intPl => {
                // Remove event listeners on markers
                for (const { target, type, handler } of intPl.evtList)
                    target.removeEventListener(type, handler);

                //Delete marker
                if (intPl.marker)
                    intPl.latlng = intPl.marker.getLatLng();
                    intPl.marker.remove();
                    delete intPl.marker;
                    delete intPl.evtList;
                
                // Delete popup
                if (intPl.infoPop)
                    intPl.infoPop.remove();
            });

            this.before.interestPlaces.push(...interestPlaces);
            interestPlaces.length = 0;

            setEnv4NonEdt(true);     // Exit edit status

            removeStageMapNChartMarkers();

            removeStageProfileControl();

            removeRouteMapNChartMarkers();

            removeRouteProfileControl();

            context.editedStage = null;

            context.editedIntPl = null;

            displayGlobalInfo();
        }
    }

    //---------------------------------------------------
    // Reversible command to reverse a stage's direction
    //---------------------------------------------------
    class ReverseStage {
        constructor(stage, stageIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            // Find out stage
            const stage = this.stage;
            const stageIdx = this.stageIdx;
            const beforeStage = this.before.stage;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            //Delete all sections and all points
            if (stage.points) {
                for (const point of stage.points) {
                    point.latlng = point.marker.getLatLng();
                    point.marker.remove();
                    delete point.marker;
                    for (const { target, type, handler } of point.evtList)
                        target.removeEventListener(type, handler);
                    delete point.evtList;
                }
                stage.points.length = 0;
            }
            if (stage.sections) {
                for (const section of stage.sections) {
                    section.latlngs = section.polyline.getLatLngs();
                    section.polyline.remove();
                    delete section.polyline;
                    for (const { target, type, handler } of section.evtList)
                        target.removeEventListener(type, handler);
                    delete section.evtList;
                    stage.distance = stage.distance - section.sectionDist;
                }
                stage.sections.length = 0;
            }

            // Restore points
            beforeStage.points.forEach(point => {
                const newMarker = L.marker(point.latlng, {
                    icon: getCircleIcon(stage.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
                stage.points.push({ 'marker': newMarker, 'evtList': [] });
            });

            // Restore sections
            beforeStage.sections.forEach((section, i) => {
                const newPolyline = L.polyline(section.latlngs)
                 .setStyle({ color: colors[stage.color].light })
                 .addTo(map);    // Create section
                stage.sections.push({ 'polyline': newPolyline, 'routerProfile': section.routerProfile, 'evtList': [] });
                let segmentDistsBefore = null;
                let sectionDistBefore = null;
                [ segmentDistsBefore, sectionDistBefore ] = calculateDistances(section.latlngs);
                stage.sections[i].segmentDists = segmentDistsBefore;
                stage.sections[i].sectionDist = sectionDistBefore;
                stage.distance = stage.distance + sectionDistBefore;
            });

            setEnv4EdtStg(stageIdx);

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate/update stage ascent/descent

            updateStageDataNProfile(stage, true);  // Update information about the stage to be displayed in popup
            
            displayGlobalInfo();
        }

        redo() {
            // Find out stage
            const stage = this.stage;
            const stageIdx = this.stageIdx;
            const afterStage = this.after.stage;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            //Delete all sections and all points
            if (stage.points) {
                for (const point of stage.points) {
                    point.latlng = point.marker.getLatLng();
                    point.marker.remove();
                    delete point.marker;
                    for (const { target, type, handler } of point.evtList)
                        target.removeEventListener(type, handler);
                    delete point.evtList;
                }
                stage.points.length = 0;
            }
            if (stage.sections) {
                for (const section of stage.sections) {
                    section.latlngs = section.polyline.getLatLngs();
                    section.polyline.remove();
                    delete section.polyline;
                    for (const { target, type, handler } of section.evtList)
                        target.removeEventListener(type, handler);
                    delete section.evtList;
                    stage.distance = stage.distance - section.sectionDist;
                }
                stage.sections.length = 0;
            }

            // Generate stage's points
            afterStage.points.forEach(point => {
                const newMarker = L.marker(point.latlng, {
                    icon: getCircleIcon(stage.color, 'light'),
                    pane: 'markerEditPane',
                    draggable: true,
                    autoPan: false,
                    bubblingMouseEvents: true
                }).addTo(map);
                stage.points.push({ 'marker': newMarker, 'evtList': [] });
            });

            // Generate stage's sections
            afterStage.sections.forEach((section, i) => {
                const newPolyline = L.polyline(section.latlngs)
                 .setStyle({ color: colors[stage.color].light })
                 .addTo(map);    // Create section
                stage.sections.push({ 'polyline': newPolyline, 'routerProfile': context.routerProfile, 'evtList': [] });
                let segmentDistsAfter = null;
                let sectionDistAfter = null;
                [ segmentDistsAfter, sectionDistAfter ] = calculateDistances(section.latlngs);
                stage.sections[i].segmentDists = segmentDistsAfter;
                stage.sections[i].sectionDist = sectionDistAfter;
                stage.distance = stage.distance + sectionDistAfter;
            });

            setEnv4EdtStg(stageIdx);

            [stage.ascent, stage.descent] = calculateAscentAndDescent(stage);    // Calculate/update stage ascent/descent

            updateStageDataNProfile(stage, true);  // Update information about the stage to be displayed in popup
            
            displayGlobalInfo();
        }
    }

    //-------------------------------------------
    // Reversible command to change stage's name
    //-------------------------------------------
    class SetIntPlName {
        constructor(intPl, intPlIdx, before, after) {
            this.intPl = intPl;
            this.intPlIdx = intPlIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            // Find out interest place
            const intPl = this.intPl;

            const intPlIdx = this.intPlIdx;

            if (intPlIdx != context.editedIntPl) {
                quitEditIntPl();

                setEnv4EdtIntPl(intPlIdx);
            }

            // Restore name
            intPl.name = this.before.name;

            updateIntPlData(intPl, true);
        }

        redo() {
            // Find out stage
            const intPl = this.intPl;

            const intPlIdx = this.intPlIdx;

            if (intPlIdx != context.editedIntPl) {
                quitEditIntPl();

                setEnv4EdtIntPl(intPlIdx);
            }

            // Change name
            intPl.name = this.after.name;

            updateIntPlData(intPl, true);
        }
    }

    //-------------------------------------------
    // Reversible command to change stage's name
    //-------------------------------------------
    class SetStageName {
        constructor(stage, stageIdx, before, after) {
            this.stage = stage;
            this.stageIdx = stageIdx;
            this.before = before;
            this.after = after;
        }

        undo() {
            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Restore name
            stage.name = this.before.name;

            // Update information to be displayed for the stage
            updateStageDataNProfile(stage, true);
        }

        redo() {
            // Find out stage
            const stage = this.stage;

            const stageIdx = this.stageIdx;

            if (stageIdx != context.editedStage) {
                quitEditStage();

                setEnv4EdtStg(stageIdx);
            }

            // Change name
            stage.name = this.after.name;
                        
            // Update information to be displayed for the stage
            updateStageDataNProfile(stage, true);
        }
    }

    //***********************
    // ADDITIONAL FUNCTIONS *
    //***********************

    //----------------------------------------------------------------------------------------------------
    // Calculate stage's ascent and descent with smoothing the elevations returned by BRouter or Valhalla
    //----------------------------------------------------------------------------------------------------
    function calculateAscentAndDescentOld(stage) {
        /*console.log("*****************************************************************************************************************************");
        stage.sections.forEach(section => {
            const latlngs = section.polyline.getLatLngs();
            let lats = "Latitudes: " + latlngs[0].lat.toFixed(4);
            let lngs = "Longitudes: " + latlngs[0].lng.toFixed(4);
            let alts = "Altitudes: " + latlngs[0].alt.toFixed(4);
            for (let i = 1; i < latlngs.length; i++) {
                lats = lats + ", " + latlngs[i].lat.toFixed(4);
                lngs = lngs + ", " + latlngs[i].lng.toFixed(4);
                alts = alts + ", " + latlngs[i].alt.toFixed(4);
            }
            console.log(lats);
            console.log(lngs);
            console.log(alts);
        });*/

        const SMOOTH_WINDOW = 3;    // A sample of n preceding and n following points surrounding the current point will be used to smooth the calculated ascent and descent
                                    // SMOOTH_WINDOW = 0 -> No smoothing
        //console.log("SMOOTH_WINDOW: " + SMOOTH_WINDOW);
        let ascent = null;     // Calculated ascent
        let descent = null;    // Calculated descent

        let sample = [];    // Array of the altitudes of the points surrounding the current point
        let sampTotal = 0;   // Total of the altitudes of the points in "sample" array
        let sampNotNullNb = 0;      // Nb of not null altitudes in "sample" array
        let prevSmoothAlt = null;
        
        if (!stage.sections[0] || !stage.sections[0].polyline)
            return [null, null];

        for (let k = 0; k < (2 * SMOOTH_WINDOW) + 1; k++)     // Add ghost points at the left of the sample
            sample.push(null);

        let i = 0;      // Section index
        let j = -1;     // Index of point in section
        let latlngs = null;
        let endOfStageReached = false;
        while(true) {
            // Remove first point of sample
            if (sample[0] !== null) {
                sampTotal = sampTotal - sample[0];  // Update sum of altitudes for sample
                sampNotNullNb--;    // Update number of not null altitudes for the sample
            }
            sample.shift();

            // While sample is not complete, add other points if available
            while (!endOfStageReached && sample.length < (2 * SMOOTH_WINDOW) + 1) {   // End of stage not reached
                j++;
                //console.log("Section " + i + " of " + stage.sections.length + ", point " + j + " of " + stage.sections[i].polyline.getLatLngs().length);
                if (latlngs === null) {
                    latlngs = stage.sections[i].polyline.getLatLngs();
                    //console.log("New section");
                }
                if (j < latlngs.length) {    // End of section not reached
                    // Add point to sample if its altitude is known
                    if (latlngs[j].alt) {
                        sample.push(latlngs[j].alt);
                        sampTotal = sampTotal + sample[sample.length - 1];
                        sampNotNullNb++;
                        //console.log("Current alt: " + latlngs[j].alt);
                    } else {
                        sample.push(null);
                        //console.log("Current alt is unknown");
                    }
                } else if (j === latlngs.length && i < stage.sections.length - 1) {     // End of section reached, but not end of stage
                    //console.log("End of section reached");
                    i++;
                    j = 0;
                    latlngs = null;
                    continue;     // Skip first point of section ignored because the same as last point of previous section
                } else {    // End of section and end of stage reached
                    endOfStageReached = true;

                    break;
                }
            }

            if (endOfStageReached) {
                if (sampNotNullNb > 0) {   // End of stage reached and all points taken into account
                    /*let alts = "Altitudes (" + i + ", " + j + "): ";
                    for (let l = 0; l < sample.length; l++) {
                        if (l === 0 && l < sample.length - 1)
                            alts = alts + l + ") " + sample[l] + " | ";
                        else if (l < sample.length - 1)
                            alts = alts + l + ") " + sample[l] + " | ";
                        else
                            alts = alts + l + ") " + sample[l];
                    }
                    console.log(alts);*/
                } else
                    break;
            }

            let smoothAlt = null;
            if (sampNotNullNb > 0 )
                smoothAlt = sampTotal / sampNotNullNb;      // Calculate smoothed altitude for the point as the average altitude of the sample
            if (smoothAlt != null && prevSmoothAlt != null) {
                let diff = smoothAlt - prevSmoothAlt;     // Calculate smoothed altitude difference with the previous point
                // Update ascent and descent
                if (diff > 0) {
                    if (ascent !== null)
                        ascent = ascent + diff;
                    else
                        ascent = diff;
                    if (descent === null)
                        descent = 0;
                } else if (diff < 0) {
                    if (ascent === null)
                        ascent = 0;
                    if (descent !== null)
                        descent = descent + diff;
                    else
                        descent = diff;
                } else {        // diff = 0
                    if (ascent === null)
                        ascent = 0;
                    if (descent === null)
                        descent = 0;
                }
                
                //console.log("sampTotal: " + sampTotal + ", sampNotNullNb: " + sampNotNullNb + ", prevSmoothAlt: " + prevSmoothAlt + ", smoothAlt: " + smoothAlt + 
                //    ", diff: " + diff + ", ascent: " + ascent + ", descent: " + descent);
            } //else if (prevSmoothAlt === null)
                //console.log("sampTotal: " + sampTotal + ", sampNotNullNb: " + sampNotNullNb + ", smoothAlt: " + smoothAlt);

            if (smoothAlt != null)    // Save point smoothed altitude for future use with next point
                prevSmoothAlt = smoothAlt;
        }
        //console.log("FINAL RESULT: ascent: " + ascent + " , descent: " + descent);
        return [ascent, descent];
    }

    //----------------------------------------------------------------------------------------------------
    // Calculate stage's ascent and descent with smoothing the elevations returned by BRouter or Valhalla
    //----------------------------------------------------------------------------------------------------
    function calculateAscentAndDescent(stage) {
        if (!stage.sections[0] || !stage.sections[0].polyline)
            return [null, null];

        let ascent = 0;     // Calculated ascent
        let descent = 0;    // Calculated descent
        let prevSmoothedAlt = null;

        // Initialize curPoint, beforeSmoothPoints, afterSmoothPoints and maxPoint
        let latlngs = null;
        let curPoint = { 'alt': stage.sections[0].polyline.getLatLngs()[0].alt, 'dist': 0, 'router': stage.sections[0].routerProfile };
        let beforeSmoothPoints = [];    // Set of points before the current point used for smoothing
        let afterSmoothPoints = [];    // Set of points after the current point used for smoothing
        let maxPoint = { 'sectionIdx': 0, 'segmentIdx': 1, dist: 0, relDist: 0 };

        // Initialize afterSmoothPoints and maxPoint
        for ( ; ; ) {
            if (maxPoint.sectionIdx < stage.sections.length) {
                if (maxPoint.segmentIdx === 1 || maxPoint.segmentIdx < latlngs.length) {
                    if (maxPoint.segmentIdx === 1) {
                        latlngs = stage.sections[maxPoint.sectionIdx].polyline.getLatLngs();
                        maxPoint.router = stage.sections[maxPoint.sectionIdx].routerProfile;
                    }

                    if (latlngs[maxPoint.segmentIdx].alt)
                        maxPoint.alt = latlngs[maxPoint.segmentIdx].alt;
                    else 
                        maxPoint.alt = null;

                    maxPoint.dist += stage.sections[maxPoint.sectionIdx].segmentDists[maxPoint.segmentIdx - 1];
                    if (afterSmoothPoints.length > 0)
                        maxPoint.relDist = maxPoint.dist - afterSmoothPoints[afterSmoothPoints.length - 1].dist;
                    else
                        maxPoint.relDist = maxPoint.dist - curPoint.dist;
                    
                    if (maxPoint.alt === null || (maxPoint.relDist < routerSmoothingDists[maxPoint.router].min && maxPoint.segmentIdx !== latlngs.length - 1)) {
                        // Point is ignored
                    } else if (maxPoint.dist - curPoint.dist <= routerSmoothingDists[maxPoint.router].max)
                        afterSmoothPoints.push({ alt: maxPoint.alt, dist: maxPoint.dist, router: maxPoint.router });
                    else
                        break;      // All nearby points have been found

                    maxPoint.segmentIdx++;
                } else {
                    maxPoint.sectionIdx++;
                    maxPoint.segmentIdx = 1;
                    latlngs = null;
                }
            } else {
                maxPoint = null;
                break;      // End of stage reached
            }
        }

        /*if (maxPoint !== null)
            console.log("MaxPoint section: " + maxPoint.sectionIdx + ", position: " + maxPoint.segmentIdx + ", distance: " + maxPoint.dist + ", altitude: " + maxPoint.alt);
        else
            console.log("MaxPoint: null");*/

        // Initialize ascent and descent with first point
        let totalAlt = curPoint.alt;
        afterSmoothPoints.forEach(point => {
            totalAlt += point.alt
        });
        let smoothedAlt = totalAlt / (afterSmoothPoints.length + 1);

        /*let afterData = "After pts: ";
        afterSmoothPoints.forEach(point => {
            afterData += point.dist + "/" + point.alt + ", ";
        });

        console.log("Dist: 0, Alt: " + curPoint.alt + ", Smoothed alt: " + smoothedAlt + ", Before points nb: 0, After points nb: " + afterSmoothPoints.length + 
            ", Ascent: 0, Descent: 0\n" + afterData + "\n");*/
        
        prevSmoothedAlt = smoothedAlt;

        // Loop on all other points to complete calculation 
        for ( ; ; ) {
            // Move curPoint to beforeSmoothPoints
            beforeSmoothPoints.push({ alt: curPoint.alt, dist: curPoint.dist, router: curPoint.router });

            // Update curPoint with afterSmoothPoints or maxPoint
            if (afterSmoothPoints.length > 0) {
                curPoint = { alt: afterSmoothPoints[0].alt, dist: afterSmoothPoints[0].dist, router: afterSmoothPoints[0].router };
                afterSmoothPoints.shift();
            } else if (maxPoint !== null) {
                curPoint = { alt: maxPoint.alt, dist: maxPoint.dist, router: maxPoint.router };
                maxPoint.segmentIdx++;
                maxPoint.alt = null;    // Will be used to know that maxPoint has been moved to the next point but its data not obtained
            } else
                break;      // All stage points have been processed, exit the loop


            // Update beforeSmoothPoints
            for ( ; ; ) {
                if (beforeSmoothPoints.length === 0 || curPoint.dist - beforeSmoothPoints[0].dist <= routerSmoothingDists[beforeSmoothPoints[0].router].max)
                    break;
                else
                    beforeSmoothPoints.shift();
            }

            // Update afterSmoothPoints and maxPoint
            if (maxPoint !== null) {
                for ( ; ; ) {
                    if (maxPoint.sectionIdx < stage.sections.length) {
                        if (maxPoint.segmentIdx < latlngs.length) {
                            if (maxPoint.alt === null) {    // When the data of maxPoint have not been obtained yet
                                if (maxPoint.segmentIdx === 1) {
                                    latlngs = stage.sections[maxPoint.sectionIdx].polyline.getLatLngs();
                                    maxPoint.router = stage.sections[maxPoint.sectionIdx].routerProfile;
                                }
                                if (latlngs[maxPoint.segmentIdx].alt)
                                    maxPoint.alt = latlngs[maxPoint.segmentIdx].alt;
                                else 
                                    maxPoint.alt = null;
                                
                                maxPoint.dist += stage.sections[maxPoint.sectionIdx].segmentDists[maxPoint.segmentIdx - 1];
                                if (afterSmoothPoints.length > 0)
                                    maxPoint.relDist = maxPoint.dist - afterSmoothPoints[afterSmoothPoints.length - 1].dist;
                                else
                                    maxPoint.relDist = maxPoint.dist - curPoint.dist;                              
                            }

                            if (maxPoint.alt === null || (maxPoint.relDist < routerSmoothingDists[maxPoint.router].min && maxPoint.segmentIdx !== latlngs.length - 1)) {
                                // Point is ignored
                            } else if (maxPoint.dist - curPoint.dist <= routerSmoothingDists[maxPoint.router].max)
                                afterSmoothPoints.push({ alt: maxPoint.alt, dist: maxPoint.dist, router: maxPoint.router });
                            else
                                break;      // All nearby points have been found
                            
                            maxPoint.segmentIdx++;
                            maxPoint.alt = null;
                        } else {
                            maxPoint.sectionIdx++;
                            maxPoint.segmentIdx = 1;
                            maxPoint.alt = null;
                        }
                    } else {
                        maxPoint = null;
                        break;      // End of stage reached
                    }
                }
            }

            /*if (maxPoint !== null)
                console.log("MaxPoint section: " + maxPoint.sectionIdx + ", position: " + maxPoint.segmentIdx + ", distance: " + maxPoint.dist + ", altitude: " + maxPoint.alt);
            else
                console.log("MaxPoint: null");*/

            // Update ascent and descent
            totalAlt = curPoint.alt;

            beforeSmoothPoints.forEach(point => {
                totalAlt += point.alt;
            });

            afterSmoothPoints.forEach(point => {
                totalAlt += point.alt;
            });

            smoothedAlt = totalAlt / (beforeSmoothPoints.length + afterSmoothPoints.length + 1);

            if (smoothedAlt - prevSmoothedAlt > 0)
                ascent += smoothedAlt - prevSmoothedAlt;
            else if (smoothedAlt - prevSmoothedAlt < 0)
                descent += smoothedAlt - prevSmoothedAlt;

            /*let beforeData = "Before pts: ";
            beforeSmoothPoints.forEach(point => {
                beforeData += point.dist + "/" + point.alt + ", ";
            });

            let afterData = "After pts: ";
            afterSmoothPoints.forEach(point => {
                afterData += point.dist + "/" + point.alt + ", ";
            });

            console.log("Dist: " + curPoint.dist + ", Alt: " + curPoint.alt + ", Smoothed alt: " + smoothedAlt + ", Before points nb: " + beforeSmoothPoints.length + 
                ", After points nb: " + afterSmoothPoints.length + ", Ascent: " + ascent + ", Descent: " + descent + "\n" + beforeData + "\n" + afterData + "\n");*/
            
            prevSmoothedAlt = smoothedAlt;
        }

        return [ascent, descent];
    }

    //------------------------------------
    // Calculate distances between points
    //------------------------------------
    function calculateDistances(points) {
        let dists = [];
        let sectDist = 0;

        for (let i = 1; i < points.length; i++) {
            const dist = haversine(points[i - 1], points[i]);
            dists.push(dist);
            sectDist += dist;
        }

        return [dists, sectDist];
    }

    //------------------------------------------------------
    // Calculate gradient for a point of the stage or route
    //------------------------------------------------------
    function calculateGradient(idx, points) {
        const MAX_SMOTHING_DISTANCE = 35;
        const MIN_SMOTHING_DISTANCE = 15;
        const distanceFactor = context.measurementUnits === 'ME' ? 1000 : 5280;
        const convert2MetersFactor = context.measurementUnits === 'ME' ? 1 : 0.3048;

        let curr = null;
        if (typeof idx === "number") {  // Usual case
            curr = idx;
        } else if (typeof idx === "object") {   // After a gap used for indicating a stage change, the first point of the next stage returns an array
            curr = idx[0];
        } else return "";

        if (curr < 0 || curr > points.length - 1)
            return "";

        if (!points[curr].y) {
            return "";
        }

        // Calculate gradient with preceding points
        let addedPrevGradients = 0;
        let prevPointsNb = 0;
        let lastCurr = curr;
        let metricTotalDist = 0;
        for (let i = curr - 1; i >= 0; i--) {
            const dist = (points[lastCurr].x - points[i].x) * distanceFactor;
            const metricDist = dist * convert2MetersFactor;
            metricTotalDist += metricDist;
            
            if (points[i].y && metricDist >= MIN_SMOTHING_DISTANCE) {
                addedPrevGradients += (points[lastCurr].y - points[i].y) / dist;
                prevPointsNb++;
                lastCurr = i;
            }

            if (metricTotalDist > MAX_SMOTHING_DISTANCE)
                break;
        }
        let prevGradient = 0;
        if (prevPointsNb > 0)
            prevGradient = addedPrevGradients / prevPointsNb;

        // Calculate gradient with following points
        let addedNextGradients = 0;
        let nextPointsNb = 0;
        lastCurr = curr;
        metricTotalDist = 0;
        for (let i = curr + 1; i < points.length; i++) {
            const dist = (points[i].x - points[lastCurr].x) * distanceFactor;
            const metricDist = dist * convert2MetersFactor;
            metricTotalDist += metricDist;

            if (points[i].y && metricDist >= MIN_SMOTHING_DISTANCE) {
                addedNextGradients += (points[i].y - points[lastCurr].y) / dist;
                nextPointsNb++;
                lastCurr = i;
            }

            if (metricTotalDist > MAX_SMOTHING_DISTANCE)
                break;
        }
        let nextGradient = 0;
        if (nextPointsNb > 0)
            nextGradient = addedNextGradients / nextPointsNb;

        // Complete gradient calculation with averaging
        let gradient = "";
        if (prevPointsNb > 0 && nextPointsNb > 0)
            gradient = (100 * ((prevGradient + nextGradient) / 2)).toFixed(0);
        else if (prevPointsNb > 0)
            gradient = (100 * prevGradient).toFixed(0);
        else if (nextPointsNb > 0)
            gradient = (100 * nextGradient).toFixed(0);
        if (gradient === "-0")
            gradient = "0";

        return gradient;
    }

    //----------------------------------------
    // Disable dragging for an interest place
    //----------------------------------------
    function disableIntPlDragging(intPl) {
        if (intPl)
            intPl.marker.dragging.disable();
    }
    
   //-------------------------------------------------
    // Disable dragging for all the markers of a stage
    //-------------------------------------------------
    function disableStagePointsDragging(stage) {
        if (stage) {
            stage.points.forEach(point => {
                point.marker.dragging.disable();
            });
        }
    }

    //------------------------------------------------
    // Disable an error at the top center of the page
    //------------------------------------------------
    function displayError(text, duration) {
        const message = document.querySelector(".msg-text");
        message.style.display = "inline-block";
        message.style.backgroundColor = "red";
        message.textContent = text;

        if (typeof duration === 'undefined')
            duration = 4000;

        if (duration >= 0) {
            setTimeout(() => {
                message.style.display = "none";
            }, duration);
        }
    }
    
    //-------------------------------------------------
    // Disable a message at the top center of the page
    //-------------------------------------------------
    function displayMessage(text, duration) {
        const message = document.querySelector(".msg-text");
        message.style.display = "inline-block";
        message.style.backgroundColor = "black";
        message.textContent = text;

        if (typeof duration === 'undefined')
            duration = 4000;

        if (duration >= 0) {
            setTimeout(() => {
                message.style.display = "none";
            }, duration);
        }
    }
    
    //-------------------------------------
    // Dump all stages and interest points
    //-------------------------------------
    function dumpRoute() {
        let stageNb = 0;
        if (typeof stages !== "undefined")
            stageNb = stages.length;

        let intPlNb = 0;
        if (typeof interestPlaces !== "undefined")
            intPlNb = interestPlaces.length;

        console.log("ROUTE (" + stageNb + " stages, " + intPlNb + " interest places):");

        if (stageNb > 0 ) {
            console.log("  STAGES (" + stageNb + "):");
            stages.forEach((stage, i) => {
                let name = "<undefined>";
                if (typeof stage.name !== "undefined") {
                    if (stage.name !== null)
                        name = stage.name;
                    else
                        name = "<null>";
                }

                let pointNb = 0;
                if (typeof stage.points !== "undefined")
                    pointNb = stage.points.length;

                let sectionNb = 0;
                if (typeof stage.sections !== "undefined")
                    sectionNb = stage.sections.length;

                console.log("  - Stage " + i + ": " + name + " (" + pointNb + " points, " + sectionNb + " sections)");

                if (pointNb > 0) {
                    console.log("    POINTS (" + pointNb + "):");
                    stage.points.forEach((point, j) => {
                        let markerNb = 0;
                        if (typeof point.marker !== "undefined") {
                            if (point.marker != null)
                                markerNb = 1;
                        }
                        let eventNb = 0;
                        if (typeof point.evtList !== "undefined")
                            eventNb = point.evtList.length;
                        const latlng = point.marker.getLatLng();
                        console.log("    - Point " + j + ": " + markerNb + " marker, " + eventNb + " events, coordinates: " + latlng.lat + "/" + latlng.lng + "/" + latlng.alt);
                    });
                }

                if (sectionNb > 0) {
                    console.log("    SECTIONS (" + sectionNb + "):");
                    stage.sections.forEach((section, j) => {
                        let polylineNb = 0;
                        let ptsNb = 0;
                        let coords = "";
                        let segDists = "";
                        if (typeof section.polyline !== "undefined") {
                            if (section.polyline != null) {
                                polylineNb = 1;
                                const latlngs = section.polyline.getLatLngs();
                                ptsNb = latlngs.length;
                                latlngs.forEach((latlng, i) => {
                                    if (i === 0) {
                                        coords += latlng.lat + "/" + latlng.lng + "/";
                                        if (latlng.alt)
                                            coords += latlng.alt;
                                        else 
                                            coords += "?";
                                        segDists += section.segmentDists[i];
                                    } else if (i === latlngs.length - 1) {
                                        coords += ", ";
                                        coords += latlng.lat + "/" + latlng.lng + "/";
                                        if (latlng.alt)
                                            coords += latlng.alt;
                                        else 
                                            coords += "?";
                                    } else {
                                        coords += ", ";
                                        segDists += ", ";
                                        coords += latlng.lat + "/" + latlng.lng + "/";
                                        if (latlng.alt)
                                            coords += latlng.alt;
                                        else 
                                            coords += "?";
                                        segDists += section.segmentDists[i];
                                    }
                                });
                            }
                        }
                        let eventNb = 0;
                        if (typeof section.evtList !== "undefined")
                            eventNb = section.evtList.length;
                        console.log("    - Section " + j + ": " + polylineNb + " polyline with " + ptsNb + " points, " + eventNb + " events, distance: " + 
                            section.sectionDist + ", router profile: " + section.routerProfile + ",\n      coordinates : [" + coords + "]" + 
                            ",\n      segment distances : [" + segDists + "]");
                    });
                }
            });
        }

        if (intPlNb > 0 ) {
            console.log("  INTEREST PLACES (" + intPlNb + ")");
            interestPlaces.forEach((intPl, i) => {
                let name = "<undefined>";
                if (typeof intPl.name !== "undefined")
                    if (intPl.name !== null)
                        name = intPl.name;
                    else
                        name = "<null>";

                let markerNb = 0;
                if (typeof intPl.marker !== "undefined") {
                    if (intPl.marker != null)
                        markerNb = 1;
                }
                let eventNb = 0;
                if (typeof intPl.evtList !== "undefined")
                    eventNb = intPl.evtList.length;
                console.log("  - Interest place " + i + ": " + markerNb + " marker, " + eventNb + " events");
            });
        }
    }
    
    //---------------------------------------
    // Enable dragging for an interest place
    //---------------------------------------
    function enableIntPlDragging(intPl) {
        if (intPl)
            intPl.marker.dragging.enable();
    }
    
    //------------------------------------------------
    // Enable dragging for all the markers of a stage
    //------------------------------------------------
    function enableStagePointsDragging(stage) {
        if (stage) {
            stage.points.forEach(point => {
                point.marker.dragging.enable();
            });
        }
    }
    
    //---------------------------------
    // Query Nominatim to find address
    //---------------------------------
    async function fetchAddressWithNominatim(latlng) {
        // Prepare request to Nominatim
        const url = "https://nominatim.openstreetmap.org/reverse?lat=" + latlng.lat + "&lon=" + latlng.lng + "&zoom=18&addressdetails=0&format=json";

        try {
            // Fetch Nominatim
            const response = await fetch(url);

            // When Nominatim query failed
            if (!response.ok) {
                throw new Error(context.language === 'EN' ? `HTTP error! Status: ${response.status}` : `Erreur HTTP! Etat : ${response.status}`);
            }

            // Parse JSON
            const respJSON = await response.json();

            // Extract and return location name
            if (respJSON.display_name) 
                return respJSON.display_name;
            else 
                return `${context.language === 'EN' ? "Address not found" : "Adresse non trouvée"}`;
        } catch (err) {
            displayError(context.language === 'EN' ? "Error fetching address: " + err.message : "Erreur lors de la recherche de l'adresse : " + err.message);
            console.error(context.language === 'EN' ? "Error fetching address with Nominatim: " : "Erreur lors de la recherche de l'adresse avec Nominatim : ", err.message);

            return `${context.language === 'EN' ? "Address not found" : "Adresse non trouvée"}`;
        }
    }

    //----------------------------------------------
    // Query BRouter to find a route between points
    //----------------------------------------------
    async function fetchBRouterRoute(coordinates) {
        // Prepare request to BRouter
        let url = "https://brouter.de/brouter?lonlats=" + coordinates[0][0] + "," + coordinates[0][1]; 
        for (let i = 1; i < coordinates.length; i++) {
            url +=  "|" + coordinates[i][0] + "," + coordinates[i][1];
        }

        const routerProfileDetails = routerProfiles[context.routerProfile];
        url += "&alternativeidx=0&format=geojson" + "&profile=" + routerProfileDetails[0];

        for (let i = 1; i < routerProfileDetails.length; i++) {
            url = url + "&profile:" + routerProfileDetails[i] + "=1";
        }

        try {
            // Fetch BRouter GeoJSON
            const response = await fetch(url);

            if (!response.ok) {
                if (response.status === 400)
                    throw new Error(context.language === 'EN' ? "Failed to find a path to this location" : "Pas de chemin trouvé pour ce lieu");
                else 
                    throw new Error(context.language === 'EN' ? `HTTP error, status: ${response.status}` : `Erreur HTTP, état: ${response.status}`);
            }

            // Parse JSON
            const geojson = await response.json();

            // Extract coordinates from the first LineString
            const coords = geojson.features[0].geometry.coordinates;

            // Convert to {lat: ..., lng: ..., alt: ...} objects
            return coords.map(([lon, lat, alt]) => ({
                lat: lat,
                lng: lon,
                alt: alt
            }));
        } catch (err) {
            console.error(context.language === 'EN' ? "Error fetching route with BRouter: " : "Erreur lors de la recherche d'un itinéraire avec BRouter : ", err.message);
            displayError(context.language === 'EN' ? "Error fetching route (BRouter: " + err.message + ')' : "Erreur lors de la recherche d'un itinéraire (BRouter : " + err.message + ')');
            return null;
        }
    }

    //-----------------------------------------
    // Query Nominatim to geolocate an address
    //-----------------------------------------
    async function fetchCoordinatesWithNominatim(address, coordinates) {
        // Nominatim's URL
        const url = "https://nominatim.openstreetmap.org/search?q=" + address +
            "&format=json&polygon_geojson=1&dedupe&limit=10";

        try {
            // Fetch Nominatim
            const response = await fetch(url);

            // When Nominatim query failed
            if (!response.ok) {
                throw new Error(context.language === 'EN' ? `HTTP error! Status: ${response.status}` : `Erreur HTTP! Etat : ${response.status}`);
            }

            // Parse JSON
            const respJSON = await response.json();

            if (respJSON.length === 0) {
                if (!coordinates)
                    throw new Error(context.language === 'EN' ? "No known location found for this address: " + address : "Pas de lieu connu trouvé pour cette adresse : " + address);
                else
                    throw new Error(context.language === 'EN' ? "No known location found tor these coordinates: " + address : "Pas de lieu connu trouvé pour ces coordonnées : " + address);
            }

            const respData = []
            respJSON.forEach(item => {    // Process the locations found by Nominatim
                let polygonJSON = null;
                if (item.geojson.type === 'Polygon' || item.geojson.type === 'MultiPolygon') {  // Did Nominatim return an area for the location?
                    polygonJSON = JSON.parse('{"type": "FeatureCollection", "features": [{"type": "Feature", "properties": {}}]}');
                    polygonJSON.features[0].geometry = item.geojson;
                }

                respData.push([[item.lat, item.lon], item.display_name, polygonJSON]);
            });

            return [respData, null];
        } catch (err) {
            console.error(context.language === 'EN' ? "Error fetching coordinates with Nominatim: " : "Erreur lors de l'interrogation de Monimatim : ", err.message);

            return [null, context.language === 'EN' ? "Error fetching coordinates with Nominatim (" + err.message + ")" : "Erreur lors de l'interrogation de Nominatim ( " + err.message + ")"];
        }
    }

    //--------------------------------------------------
    // Fetch city name from coordinates using Nominatim
    //--------------------------------------------------
    async function fetchCityWithNominatim(latlng) {
        // Nominatim's reverse geocoding URL
        const url = "https://nominatim.openstreetmap.org/reverse?lat=" + latlng.lat + "&lon=" + latlng.lng + "&zoom=10&addressdetails=0&format=json";

        try {
            // Fetch Nominatim
            const response = await fetch(url);

            // When Nominatim query failed
            if (!response.ok) {
                throw new Error(context.language === 'EN' ? `HTTP error! Status: ${response.status}` : `Erreur HTTP! Etat : ${response.status}`);
            }

            // Parse JSON
            const respJSON = await response.json();

            // Extract and return location name
            if (respJSON.name) 
                return respJSON.name;
            else 
                return null;
        } catch (err) {
            displayError(context.language === 'EN' ? "Error fetching city name: " + err.message : "Erreur lors de la recherche du nom de la ville :" + err.message);
            console.error(context.language === 'EN' ? "Error fetching city name with Nominatim: " : "Erreur lors de la recherche du nom de la ville avec Monimatim : ", err.message);
            return null;
        }
    }

    //-------------------------------------------------------------
    // Query Open-Meteo Elevation to find the elevation of a point
    //-------------------------------------------------------------
    async function fetchOpenMeteoElevation(latlng) {
        // Prepare request to Open-Meteo Elevation
        const url = "https://api.open-meteo.com/v1/elevation?latitude=" + latlng.lat + "&longitude=" + latlng.lng;

        try {
            // Fetch Open Elevation
            const response = await fetch(url);

            // Check response
            if (!response.ok)
                throw new Error(context.language === 'EN' ? `HTTP error: ${response.status}` : `Erreur HTTP : ${response.status}`);

            // Parse JSON
            const data = await response.json();

            return {
                lat: latlng.lat,
                lng: latlng.lng,
                alt: data.elevation[0]
            };
        } catch (err) {
            console.error(context.language === 'EN' ? "Open-Meteo Elevation error: " : "Erreur Open-Meteo Elevation : ", err.message);
            
            return { lat: latlng.lat, lng: latlng.lng, alt: null };
        }
    }

    //------------------------------------------------------
    // Fetch place address from coordinates using Nominatim
    //------------------------------------------------------
    async function fetchPlaceWithNominatim(latlng) {
        // Nominatim's reverse geocoding URL
        const url = "https://nominatim.openstreetmap.org/reverse?lat=" + latlng.lat + "&lon=" + latlng.lng + "&zoom=18&addressdetails=1&format=json";

        try {
            // Fetch Nominatim
            const response = await fetch(url);

            // When Nominatim query failed
            if (!response.ok) {
                throw new Error(context.language === 'EN' ? `HTTP error! Status: ${response.status}` : `Erreur HTTP! Etat : ${response.status}`);
            }

            // Parse JSON
            const respJSON = await response.json();

            // Extract and return location name
            let townName = null;
            if (respJSON.address.village)
                townName = respJSON.address.village;
            else if (respJSON.address.town)
                townName = respJSON.address.town;
            else if (respJSON.address.city)
                townName = respJSON.address.city;

            let displayName = null;
            if (respJSON.display_name) {
                displayName = respJSON.display_name;
                if (townName !== null) {
                    const pos = displayName.search(townName);
                    if (pos >= 0)
                        displayName = displayName.slice(0, pos + townName.length);
                }
            }

            return displayName;
        } catch (err) {
            displayError(context.language === 'EN' ? "Error fetching place address: " + err.message : "Erreur lors de la recherche de l'adresse du lieu : " + err.message);
            console.error(context.language === 'EN' ? "Error fetching place address with Nominatim: " : "Erreur lors de la recherche de l'adresse du lieu avec Monimatim : ", err.message);
            return null;
        }
    }

    //-----------------------------------------------
    // Query Valhalla to find a route for travels by car
    //-----------------------------------------------
    async function fetchValhallaRoute(coordinates) {
        // Prepare request to Valhalla
        const url = "https://valhalla1.openstreetmap.de/route";
        
        const request = {
            locations: [],
            costing: "auto",
            shape_format: "geojson"
        };
        
        const routerProfileDetails = routerProfiles[context.routerProfile];
        if (routerProfileDetails.length === 1) {
            const [key, value] = routerProfileDetails[0].split(":").map(s => s.trim());
            const parsedValue = value === "true" ? true :
                    value === "false" ? false :
                    Number(value);

            request.costing_options = {
                auto: {
                    [key]: parsedValue
                }
            };
        }
        
        for (let i = 0; i < coordinates.length; i++) {
            request.locations.push({ 'lat': coordinates[i][1], 'lon': coordinates[i][0] });
        }

        try {
            // Fetch Valhalla GeoJSON
            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(request)
            });

            if (!response.ok) {
                if (response.status === 400)
                    throw new Error(context.language === 'EN' ? "Failed to find a path to this location" : "Pas de chemin trouvé pour ce lieu");
                else 
                    throw new Error(context.language === 'EN' ? `HTTP error, status: ${response.status}` : `Erreur HTTP, état: ${response.status}`);
            }

            // Parse JSON
            const data = await response.json();
            const points = [];

            for (const leg of data.trip.legs) {

                // Decode the coordinates returned by Valhalla
                const latlngs = decodeValhallaPolyline(leg.shape);

                // Request elevation for exactly these coordinates
                const elevationResponse = await fetch(
                    "https://valhalla1.openstreetmap.de/height", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            encoded_polyline: leg.shape,
                            height_precision: 1
                        })
                    }
                );

                if (!elevationResponse.ok) {
                    throw new Error(context.language === 'EN' ? 
                        `Valhalla elevation error: ${elevationResponse.status}` :
                        `Erreur de validation Valhalla : ${elevationResponse.status}`
                    );
                }

                const elevationData = await elevationResponse.json();

                if (!Array.isArray(elevationData.height) ||
                    elevationData.height.length !== latlngs.length) {
                    throw new Error(context.language === 'EN' ? "Elevation and coordinate counts do not match" : "Les nombres d'altitudes et de coordonnées ne correspondent pas");
                }

                // Associate each coordinate with its elevation
                latlngs.forEach(([lat, lng], i) => {
                    points.push({
                        lat: lat,
                        lng: lng,
                        alt: elevationData.height[i]
                    });
                });
            }

            return points;
        } catch (err) {
            console.error(context.language === 'EN' ? "Error fetching route with Valhalla: " : "Erreur lors de la recherche d'un itinéraire avec Valhalla : ", err.message);
            displayError(context.language === 'EN' ? "Error fetching route (Valhalla: " + err.message + ')' : "Erreur lors de la recherche d'un itinéraire (Valhalla : " + err.message + ')');
            return null;
        }

        function decodeValhallaPolyline(str) {
            let index = 0;
            let lat = 0;
            let lng = 0;
            const coordinates = [];
            const factor = 1e6;

            while (index < str.length) {
                let shift = 0;
                let result = 0;
                let byte;

                do {
                    byte = str.charCodeAt(index++) - 63;
                    result |= (byte & 0x1f) << shift;
                    shift += 5;
                } while (byte >= 0x20);

                lat += (result & 1) ? ~(result >> 1) : (result >> 1);

                shift = 0;
                result = 0;

                do {
                    byte = str.charCodeAt(index++) - 63;
                    result |= (byte & 0x1f) << shift;
                    shift += 5;
                } while (byte >= 0x20);

                lng += (result & 1) ? ~(result >> 1) : (result >> 1);

                coordinates.push([lat / factor, lng / factor]);
            }

            return coordinates;
        }
    }

    //-------------------------------------------------
    // Find closest section part from clicked position
    //-------------------------------------------------
    function findClosestSectionAndPoint(latlngs, clickLatLng) {
        let minDistance = Infinity;
        let closestIdx = -1;

        // Find closest section segment
        for (let i = 0; i < latlngs.length - 1; i++) {
            const segStart = latlngs[i];
            const segEnd = latlngs[i + 1];
        
            // Distance from point to segment
            const distance = L.LineUtil.pointToSegmentDistance(
                map.latLngToLayerPoint(clickLatLng),
                map.latLngToLayerPoint(segStart),
                map.latLngToLayerPoint(segEnd)
            );

            if (distance < minDistance) {
                minDistance = distance;
                closestIdx = i;
            }
        }

        // Find closest point in section part
        const closestPoint = closestPointOnSection(clickLatLng, latlngs[closestIdx], latlngs[closestIdx + 1]);

        return {index: closestIdx, point: closestPoint}; // Index of the section part and closest point

        //------------------------------------------------
        // Function to find closest point on section part
        //------------------------------------------------
        function closestPointOnSection(p, p1, p2) {
            const dLng = p2.lng - p1.lng;
            const dLat = p2.lat - p1.lat;
            const dAlt = p2.alt - p1.alt;

            const l2 = dLng * dLng + dLat * dLat;   // Square of the distance between p1 and p2
            if (l2 === 0) 
                return { lat: p1.lat, lng: p1.lng }; // p1 == p2

            // Projection parameter t (scalar product of two vectors clamped to [0, 1]) - 
            let t = ((p.lng - p1.lng) * dLng + (p.lat - p1.lat) * dLat) / l2;
            t = Math.max(0, Math.min(1, t));

            return {
                lat: p1.lat + t * dLat,
                lng: p1.lng + t * dLng,
                alt: p1.alt + t * dAlt
            };
        }
    }

    //-------------------------------------------------------------
    // Find closest closest registered point from hovered position
    //-------------------------------------------------------------
    function findClosestRegisteredPoint(latlngs, latlng) {
        let minDistance = Infinity;
        let closestIdx = -1;

        // Find closest section segment
        for (let i = 0; i < latlngs.length - 1; i++) {           
            const distance = haversine(latlngs[i], latlng);     // Distance from point to segment
            if (distance < minDistance) {
                minDistance = distance;
                closestIdx = i;
            }
        }

        return { index: closestIdx, point: latlngs[closestIdx], distance: minDistance };      // Index of the closest registered point
    }

    //--------------------------------------------------------------------------
    // Find stage closest section, point and distance (from hovered position)
    //--------------------------------------------------------------------------
    function findClosestSectPointDistOnRoute(latlng) {
        let closestStageIdx = -1;
        let closestSectIdx = -1;
        let closestPtIdx = -1;
        let minDistance = Infinity;

        const latlngPix = map.latLngToLayerPoint(latlng);

        // Find closest stage, point and distance
        for (let h = 0; h < stages.length; h++) {
            for (let i = 0; i < stages[h].sections.length; i++) {
                const latlngs = stages[h].sections[i].polyline.getLatLngs();
                for (let j = 0; j < latlngs.length; j++) {
                    const latlng2Pix = map.latLngToLayerPoint(latlngs[j]);
                    const dist = latlngPix.distanceTo(latlng2Pix);     // Distance from hovered point to stage point
                    if (dist < minDistance) {
                        closestStageIdx = h;
                        closestSectIdx = i;
                        closestPtIdx = j;
                        minDistance = dist;
                    }
                }
            }
        }

        return { stageIdx: closestStageIdx, sectionIdx: closestSectIdx, pointIdx: closestPtIdx, distance: minDistance };      // Index of the closest registered point
    }

    //--------------------------------------------------------------------------
    // Find stage closest section, point and distance (from hovered position)
    //--------------------------------------------------------------------------
    function findClosestSectPointDistOnStage(stage, latlng) {
        let closestSectIdx = -1;
        let closestPtIdx = -1;
        let minDistance = Infinity;
        const latlngPix = map.latLngToLayerPoint(latlng);

        // Find closest stage, point and distance
        for (let i = 0; i < stage.sections.length; i++) {
            const latlngs = stage.sections[i].polyline.getLatLngs();
            for (let j = 0; j < latlngs.length; j++) {
                const latlng2Pix = map.latLngToLayerPoint(latlngs[j]);
                const dist = latlngPix.distanceTo(latlng2Pix);     // Distance from hovered point to stage point
                if (dist < minDistance) {
                    closestSectIdx = i;
                    closestPtIdx = j;
                    minDistance = dist;
                }
            }
        }

        return { sectionIdx: closestSectIdx, pointIdx: closestPtIdx, distance: minDistance };      // Index of the closest registered point
    }

    //----------------------------
    // Focus the map on the route
    //----------------------------
    function focusOnRoute() {
        let bounds = L.latLngBounds([]);    // Initialize an array of all polyline bounds

        stages.forEach(stage => {   // Store the bounds of all polylines of all stages
            stage.sections.forEach(section => {
                if (section.polyline)
                    bounds.extend(section.polyline.getBounds());
            });
            if (stage.points.length === 1)
                bounds.extend(stage.points[0].marker.getLatLng());
        });

        interestPlaces.forEach(intPl => {   // Store the bounds of all markers of all interest places
            bounds.extend(intPl.marker.getLatLng());
        })

        if (bounds.isValid())
            map.fitBounds(bounds);  // Focus the map on the polylines
    }

    //---------------------------------------
    // Focus the map on the interest place
    //---------------------------------------
    function focusOnIntPl() {
        if (context.editedIntPl === null || context.editedIntPl === -1)
            return;

        const intPl = interestPlaces[context.editedIntPl];

        if (!intPl. marker)
            return;

        map.setView(intPl.marker.getLatLng(), Math.max(15, map.getZoom()));  // Focus the map on the interest place
    }

    //----------------------------
    // Focus the map on the route
    //----------------------------
    function focusOnStage() {
        const stage = stages[context.editedStage];

        let bounds = L.latLngBounds([]);    // Initialize an array of all polyline bounds

        stage.sections.forEach(section => {
            bounds.extend(section.polyline.getBounds());
        });
        if (stage.points.length === 1)
            bounds.extend(stage.points[0].marker.getLatLng());

        if (bounds.isValid())
            map.fitBounds(bounds);  // Focus the map on the polylines
    }

    //--------------------------------------
    // Get circle icon of a specified color
    //--------------------------------------
    function getCircleIcon(color, shade) {
        return L.divIcon({
            className: '',
            html: `<div style="
                width: 7px;
                height: 7px;
                background: transparent;
                border: 3px solid ${colors[color][shade]};
                border-radius: 50%;
            "></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
    }

    //------------
    // Get cookie
    //------------
    function getCookie(cname) {
        let name = cname + "=";
        let ca = document.cookie.split(';');

        for(let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) == ' ') {
                c = c.substring(1);
            }
            if (c.indexOf(name) == 0) {
                return c.substring(name.length, c.length);
            }
        }

        return "";
    }

    //---------------------------------------
    // Get diamond icon of a specified color
    //---------------------------------------
    function getStageStartIcon(color, smallerIconsColor, shade) {
        if (!context.smallerIcons)
            return L.divIcon({
                className: '',
                html: `<div style="
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 10px;
                    height: 10px;
                    background: transparent;
                    border: 3px solid ${colors[color][shade]};
                    transform: translate(-50%, -50%) rotate(45deg);
                "></div>`,
                iconSize: [18, 18],
                iconAnchor: [9, 9]
            });
        else
            return L.divIcon({
                className: '',
                html: `<div style="
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 5px;
                    height: 5px;
                    background: ${colors[smallerIconsColor][shade]};
                    border: 3px solid ${colors[smallerIconsColor][shade]};
                    transform: translate(-50%, -50%) rotate(45deg);
                "></div>`,
                iconSize: [9, 9],
                iconAnchor: [4, 4]
            });
}
    
    //---------------------------------------------
    // Get double square icon of a specified color
    //---------------------------------------------
    function getStageStartEndIcon(color, smallerIconsColor, shade) {
        if (!context.smallerIcons)
            return L.divIcon({
                className: '',
                html: `
                    <div style="
                        position: relative;
                        width: 13px;
                        height: 13px;
                    ">
                        <!-- Base square -->
                        <div style="
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            width: 10px;
                            height: 10px;
                            background: transparent;
                            border: 3px solid ${colors[color][shade]};
                            transform: translate(-50%, -50%);
                        "></div>

                        <!-- Rotated square -->
                        <div style="
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            width: 10px;
                            height: 10px;
                            background: transparent;
                            border: 3px solid ${colors[color][shade]};
                            transform: translate(-50%, -50%) rotate(45deg);
                        "></div>
                    </div>
                `,
                iconSize: [13, 13],
                iconAnchor: [6, 6]
            });
        else
            return L.divIcon({
                className: '',
                html: `
                    <div style="
                        position: relative;
                        width: 7px;
                        height: 7px;
                    ">
                        <!-- Base square -->
                        <div style="
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            width: 5px;
                            height: 5px;
                            background: ${colors[smallerIconsColor][shade]};
                            border: 3px solid ${colors[smallerIconsColor][shade]};
                            transform: translate(-50%, -50%);
                        "></div>

                        <!-- Rotated square -->
                        <div style="
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            width: 5px;
                            height: 5px;
                            background: ${colors[smallerIconsColor][shade]};
                            border: 3px solid ${colors[smallerIconsColor][shade]};
                            transform: translate(-50%, -50%) rotate(45deg);
                        "></div>
                    </div>
                `,
                iconSize: [7, 7],
                iconAnchor: [3, 3]
            });
    }
    
    //------------------------------------
    // Get star icon of a specified color
    //------------------------------------
    function getInterestPlaceIcon(color, shade) {
        if (!context.smallerIcons)
            return L.divIcon({
                className: '',
                html: `
                    <div style="
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                    ">
                        <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <polygon
                                points="12,2 15,9 22,9 16.5,13.5 18.5,21 12,17 5.5,21 7.5,13.5 2,9 9,9"
                                fill="transparent"
                                stroke="${colors[color][shade]}"
                                stroke-width="3"
                            />
                        </svg>
                    </div>
                `,
                iconSize: [22, 22],
                iconAnchor: [11, 11]
            });
        else
            return L.divIcon({
                className: '',
                html: `
                    <div style="
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                    ">
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <polygon
                                points="12,2 15,9 22,9 16.5,13.5 18.5,21 12,17 5.5,21 7.5,13.5 2,9 9,9"
                                fill="${colors[color][shade]}"
                                stroke="${colors[color][shade]}"
                                stroke-width="3"
                            />
                        </svg>
                    </div>
                `,
                iconSize: [18, 18],
                iconAnchor: [9, 9]
            });
    }

    //--------------------------------------
    // Get square icon of a specified color
    //--------------------------------------
    function getStageEndIcon(color, smallerIconsColor, shade) {
        if (!context.smallerIcons)
            return L.divIcon({
                className: '',
                html: `<div style="
                    position: relative;
                    width: 13px;
                    height: 13px;
                ">
                    <div style="
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        width: 10px;
                        height: 10px;
                        background: transparent;
                        border: 3px solid ${colors[color][shade]};
                        transform: translate(-50%, -50%);
                    "></div>
                </div>`,
                iconSize: [13, 13],
                iconAnchor: [6, 6]
            });
        else
            return L.divIcon({
                className: '',
                html: `<div style="
                    position: relative;
                    width: 7px;
                    height: 7px;
                ">
                    <div style="
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        width: 6px;
                        height: 6px;
                        background: ${colors[smallerIconsColor][shade]};
                        border: 3px solid ${colors[smallerIconsColor][shade]};
                        transform: translate(-50%, -50%);
                    "></div>
                </div>`,
                iconSize: [7, 7],
                iconAnchor: [3, 3]
            });
    }

    function getTransparentIcon() {
        return L.divIcon({
            className: '',
            html: `<div style="
                width: 1px;
                height: 1px;
                background: transparent;²
                border: 3px solid transparent;
            "></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
    }

    //-------------------------------------------------
    // Display an displayError message when geolocation fails
    //-------------------------------------------------
    function handleGeolocationError(error) {
        const mode = context.modeExtraParam;
        const cursor = context.cursorExtraParam;

        if (error.code === 1)
            displayError(context.language === 'EN' ? 'Permission denied by user' : 'Permission refusée par l\'utilisateur');
        else if (error.code === 2)
            displayError(context.language === 'EN' ? 'Position not available' : 'Position non disponible');
        else if (error.code === 3)
            displayError(context.language === 'EN' ? 'Timeout exceeded' : 'Délai dépassé');
        else    
            displayError(context.language === 'EN' ? 'Unknown error' : 'Erreur inconnue')
    
        if (mode === "geoloc") {
            if (context.editedStage !== null)
                enableStagePointsDragging(stages[context.editedStage]);
        }

        map.getContainer().style.cursor = cursor;
        
        context.operationInProcess = false;    
    }  

    //---------------------------------------------------------------
    // Calculate distance between two points using haversine formula 
    //---------------------------------------------------------------
    function haversine(latlng1, latlng2) {
        const R = 6371; // Earth's radius in kilometers
        //const R = 3959; // Earth's radius in miles

        const toRad = angle => angle * Math.PI / 180;

        const dLat = toRad(latlng2.lat - latlng1.lat);
        const dLon = toRad(latlng2.lng - latlng1.lng);

        const phi1 = toRad(latlng1.lat);
        const phi2 = toRad(latlng2.lat);

        const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(phi1) * Math.cos(phi2) *
            Math.sin(dLon / 2) ** 2;

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    //--------------------------------------------------------------------------------------------
    // Improve the geometry of a section returned by BRouter or Valhalla by decimating the points
    //--------------------------------------------------------------------------------------------
    function improvePolyGeom(latlngs) {
        // Project points
        //console.log("Points returned by BRouter or Valhalla: " + latlngs.length);

        const projected = latlngs.map(ll => {
            const p = map.options.crs.project(ll);
            p.alt = ll.alt;
            return p;
        });

        // Simplify
        const smaller = L.LineUtil.simplify(projected, 1);
        //console.log("Points returned by L.LineUtil.simplify(): " + smaller.length);

        // Unproject
        const smallerLatLngs = smaller.map(p => {
            const ll = map.options.crs.unproject(p);
            return L.latLng(ll.lat, ll.lng, p.alt);
        });

        // Correct altitude interpolation
        smallerLatLngs.forEach(ll => {
            ll.alt = interpolateAltitude(ll, latlngs);
        });

        // Insert intermediate points (for pedestrian and cycling routes only)
        let maxInterval = 500;
        if (context.routerProfile.startsWith("hiking"))
            maxInterval = 100;
        else if (context.routerProfile.startsWith("car"))
            maxInterval = 2000;

        let result = [];

        for (let i = 0; i < smallerLatLngs.length - 1; i++) {
            const a = smallerLatLngs[i];
            const b = smallerLatLngs[i + 1];

            result.push(a);

            const distance = flatDistance(a, b);
            const segments = Math.max(1, Math.ceil(distance / maxInterval));

            for (let j = 1; j < segments; j++) {
                const t = j / segments;

                const lat = a.lat + t * (b.lat - a.lat);
                const lng = a.lng + t * (b.lng - a.lng);
                const alt = a.alt + t * (b.alt - a.alt);

                result.push(L.latLng(lat, lng, alt));
            }
        }

        if (smallerLatLngs.length > 0) {
            result.push(smallerLatLngs[smallerLatLngs.length - 1]);
        }
        //console.log("Points after inserting intermediate points: " + result.length + "\n");
        
        return result;

        //-------------------------------
        // Proper altitude interpolation
        //-------------------------------
        function interpolateAltitude(latlng, original) {
            let bestAlt = original[0].alt;
            let bestDist = Infinity;

            // Project the smaller point
            const P = map.options.crs.project(latlng);

            for (let i = 0; i < original.length - 1; i++) {
                const A = map.options.crs.project(original[i]);
                const B = map.options.crs.project(original[i + 1]);

                // Compute projection factor t in projected space
                const dx = B.x - A.x;
                const dy = B.y - A.y;

                const t = ((P.x - A.x) * dx + (P.y - A.y) * dy) / (dx * dx + dy * dy);
                const tt = Math.max(0, Math.min(1, t));

                // Compute projected point on segment
                const projX = A.x + tt * dx;
                const projY = A.y + tt * dy;

                // Distance in meters
                const d = Math.hypot(P.x - projX, P.y - projY);

                if (d < bestDist) {
                    bestDist = d;

                    // Interpolate altitude
                    bestAlt = original[i].alt + tt * (original[i + 1].alt - original[i].alt);
                }
            }

            return bestAlt;
        }

        //------------------------------------------------------------------------------
        // Calculate flat-earth distance in meters between two nearby geographic points
        //------------------------------------------------------------------------------
        function flatDistance(latlng1, latlng2) {
            const R = 6378137;
            const rad = Math.PI / 180;

            const lat1 = latlng1.lat * rad;
            const lat2 = latlng2.lat * rad;
            const lng1 = latlng1.lng * rad;
            const lng2 = latlng2.lng * rad;

            const dLat = lat2 - lat1;
            const dLng = lng2 - lng1;

            const dy = R * dLat;
            const dx = R * Math.cos((lat1 + lat2) / 2) * dLng;

            return Math.hypot(dx, dy);
        }
    }

    //------------------------------------------------------------------
    // Convert latitude in decimal format to degrees, minutes & seconds 
    //------------------------------------------------------------------
    function latToDMS(dec) {
        const latHem = dec < 0 ? "S" : "N";
        dec = Math.abs(dec);

        const deg = Math.floor(dec);
        const minFloat = (dec - deg) * 60;
        const min = Math.floor(minFloat);
        const minStr = String(min).padStart(2, "0");
        const secFloat = (minFloat - min) * 60;
        let secStr = Number(secFloat).toFixed(1);
        if (context.language !== 'EN') {
            secStr = secStr.replace('.', ',');
        }
        secStr = secStr.padStart(4, "0");

        return deg + "°" + minStr + "'" + secStr + "\"" + latHem;
    }

    //--------------------------------------------------------------------
    // Conrvert longitude in decimal format to degrees, minutes & seconds 
    //--------------------------------------------------------------------
    function lngToDMS(dec) {
        const lngHem = `${context.language === 'EN'
            ? dec < 0 ? "W" : "E"
            : dec < 0 ? "O" : "E"
        }`;
        dec = Math.abs(dec);

        const deg = Math.floor(dec);
        const minFloat = (dec - deg) * 60;
        const min = Math.floor(minFloat);
        const minStr = String(min).padStart(2, "0");
        const secFloat = (minFloat - min) * 60;
        let secStr = Number(secFloat).toFixed(1);
        if (context.language !== 'EN') {
            secStr = secStr.replace('.', ',');
        }
        secStr = secStr.padStart(4, "0");

        return deg + "°" + minStr + "'" + secStr + "\"" + lngHem;
    }

    //------------------------------
    // Remove stage profile control 
    //------------------------------
    function removeStageProfileControl() {
        if (context.stageProfileControl) {
            // Remove stage profile chart
            if (context.stageProfileChart) {
                context.stageProfileChart.destroy();
                context.stageProfileChart = null;
            }

            // Remove reversed index and points
            context.stageProfileChartRevIdx = null;
            context.stageProfileChartPoints = null;
            
            // Remove stage profile control
            context.stageProfileControl.remove();
            context.stageProfileControl = null;
        }
    }

    //------------------------------
    // Remove route profile control 
    //------------------------------
    function removeRouteProfileControl() {
        if (context.routeProfileControl) {
            // Remove stage profile chart
            if (context.routeProfileChart) {
                context.routeProfileChart.destroy();
                context.routeProfileChart = null;
            }

            // Remove reversed index and points
            context.routeProfileChartRevIdx = null;
            context.routeProfileChartPoints = null;
            
            // Remove stage profile control
            context.routeProfileControl.remove();
            context.routeProfileControl = null;
        }
    }

    //-----------------------------------------
    // Remove route markers from map and chart 
    //-----------------------------------------
    function removeRouteMapNChartMarkers() {
        if (context.routeProfileMapMarker) {
            context.routeProfileMapMarker.remove();
            context.routeProfileMapMarker = null;
        }

        // Remove point from chart
        if (context.routeProfileChart) {
            context.routeProfileChart.setActiveElements([]);
            context.routeProfileChart.tooltip.setActiveElements([], { x: 0, y: 0 });
            context.routeProfileChart.update();
        }
    }

    //-----------------------------------------
    // Remove stage markers from map and chart 
    //-----------------------------------------
    function removeStageMapNChartMarkers() {
        if (context.stageProfileMapMarker) {
            context.stageProfileMapMarker.remove();
            context.stageProfileMapMarker = null;
        }

        // Remove point from chart
        if (context.stageProfileChart) {
            context.stageProfileChart.setActiveElements([]);
            context.stageProfileChart.tooltip.setActiveElements([], { x: 0, y: 0 });
            context.stageProfileChart.update();
        }
    }

    //-----------------------------------------------------------------
    // Focus the map on the geolocated position and create two circles
    //-----------------------------------------------------------------
    function setGeolocPositionOnMap(position) {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude
        const zoom = context.zoomExtraParam;
        const mode = context.modeExtraParam;
        const cursor = context.cursorExtraParam;

        map.setView([lat, lng], zoom, { 'animate': true });  // Center map on geolocated position

        if (mode == 'geoloc') {
            // Remove previous layers if any
            if (context.userLocationMarker) {    
                map.removeLayer(context.userLocationMarker);
            }
            if (context.userAccuracyCircle) {
                map.removeLayer(context.userAccuracyCircle);
            }

            // Add small filled black circle to the map at user's position
            context.userLocationMarker = L.circleMarker([lat, lng], {
                radius: 5,
                fillColor: 'red',
                fillOpacity: 1,
                color: 'red',
                interactive: false
            }).addTo(map);

            // Add larger accuracy circle
            context.userAccuracyCircle = L.circleMarker([lat, lng], {
                radius: 12,
                color: 'red',
                fillOpacity: 0,
                weight: 2,
                interactive: false
            }).addTo(map);

            if (context.editedStage !== null)
                enableStagePointsDragging(stages[context.editedStage]);
        } else {
            const message = document.querySelector(".msg-text");
            message.style.display = "none";
        }

        map.getContainer().style.cursor = cursor;
        
        context.operationInProcess = false;
    }  

    //---------------------------------------------------------
    // Update information about interest place name as popup
    //---------------------------------------------------------
    function updateIntPlData(intPl, editMode) {
        if (!context.stageNRouteDataDisplayed) 
            return;
        
        // Update stage profile control
        if (editMode) { 
            if (!context.stageNRouteProfileDisplayed) {
                removeStageMapNChartMarkers();

                removeStageProfileControl();
            }
        }

        // Update stage data popup
        if (intPl.name === null || intPl.name.length === 0) {    // No stage information displayed if stage has no point
            if (intPl.infoPop)
                intPl.infoPop.remove();

            return;
        }

        // Remove interest place information popup
        if (intPl.infoPop)
            intPl.infoPop.remove();

        // Create popup with stage information content
        intPl.infoPop = L.popup(
            { closeOnClick: false, autoClose: false, autoPan: false, className: 'solid-popup' })
            .setLatLng(intPl.marker.getLatLng())
            .setContent(`<div style="text-align:left; font-size:12px; line-height:12px;"><b>${intPl.name}</b></div>`);

        // Add popup to map
        intPl.infoPop.addTo(map);
    }

    //-----------------------------------------------------------
    // Update information about stage name and distance as popup
    //-----------------------------------------------------------
    function updateStageDataNProfile(stage, editMode) {
        if (!context.stageNRouteDataDisplayed) 
            return;
        
        // Update stage profile control
        if (editMode) { 
            if (stage.points.length < 2 || !context.stageNRouteProfileDisplayed) {
                removeStageMapNChartMarkers();

                removeStageProfileControl();
            }
            else
                displayStageProfile(stage);    
        }

        // Update stage data popup
        if (stage.points.length === 0) {    // No stage information displayed if stage has no point
            if (stage.infoPop)
                stage.infoPop.remove();

            return;
        }

        // Find position where to display stage data on map
        let pos = null;
        if (editMode) 
            pos = findNearbyPosition(stage);
        else 
            pos = findMediumPosition(stage);
        if (pos === null) 
            return;

        // Find stage number
        let num = stages.indexOf(stage) + 1;  // Retrieve stage index
        if (context.editedStage != null && context.editedStage !== undefined && stages[context.editedStage] && stages[context.editedStage].points.length === 0 && context.editedStage < num)
            num--;

        // Find elevation of first and last points
        const elevation = stage.points[0].marker.getLatLng().alt;
        let elevation2 = null;
        if (stage.points.length >= 2)
            elevation2 = stage.points[stage.points.length - 1].marker.getLatLng().alt;

        // Remove previous stage information popup
        if (stage.infoPop)
            stage.infoPop.remove();

        // Create popup with stage information content
        stage.infoPop = L.popup(
            { closeOnClick: false, autoClose: false, autoPan: false, className: 'solid-popup' })
            .setLatLng(pos)
            .setContent(`<div style="text-align:left; font-size:12px; line-height:12px;">${
                stage.name && stage.name.length > 0 
                    ? `<span style="font-size:16px; line-height:24px;"><b>${num}. ${stage.name}</b></span><br>` 
                    : `<span style="font-size:16px; line-height:24px;"><b>${num}.</b></span><br>`
            }
            ${
                stage.distance > 0 
                ? `<b>Distance${context.language === 'EN' ? ':' : ' :'} </b> ${
                    context.measurementUnits === 'ME' 
                        ? `${context.language === 'EN' ? stage.distance.toFixed(3) : stage.distance.toFixed(3).replace('.', ',')} km` 
                        : `${context.language === 'EN' ? (stage.distance/1.609344).toFixed(3) : (stage.distance/1.609344).toFixed(3).replace('.', ',')} mi`
                }<br>` 
                : ''
            }
            <b>Altitude${context.language === 'EN' ? ':' : ' :'} </b> ${
                elevation !== null && elevation !== undefined
                ? context.measurementUnits === 'ME' 
                    ? `${Math.round(elevation)} m` 
                    : `${Math.round(elevation/0.3048)} ft`                 
                : '?'
            }
            ${
                stage.points.length >= 2 
                    ? `<span style="font-size:20px;">&#8594;</span> ${
                        elevation2 !== null && elevation2 !== undefined 
                        ? context.measurementUnits === 'ME' 
                            ? `${Math.round(elevation2)} m` 
                            : `${Math.round(elevation2/0.3048)} ft`
                        : '?'
                    }`
                    : ''
            }
            ${
                stage.points.length >= 2 
                    ? `<br><b>${
                        context.language === 'EN' 
                            ? 'Elevation:' 
                            : 'Dénivelé :'
                    }</b><span style="font-size:20px;">&#8593;</span> 
                        ${stage.ascent != null 
                            ? `${
                                context.measurementUnits === 'ME'
                                    ? `${Math.round(stage.ascent)} m`
                                    : `${Math.round(stage.ascent/0.3048)} ft`
                            }` 
                            : '?'
                    } <span style="font-size:20px;">&#8595;</span>
                        ${stage.descent != null 
                            ? ` ${
                                context.measurementUnits === 'ME'
                                    ? `${Math.round(-stage.descent)} m` 
                                    : `${Math.round(-stage.descent/0.3048)} ft`
                            }`
                            : '?'
                    }`
                    : ''
            }
            </div>`);

        // Add popup to map
        if (!context.hideNonEdited || editMode)
            stage.infoPop.addTo(map);
        
        //-----------------------------------------------------------------
        // Find medium position on a stage to display information about it
        //-----------------------------------------------------------------
        function findMediumPosition(stage) {
            if (stage.points && stage.points.length > 1) {
                if (stage.points.length % 2 != 0) { // Odd number of points
                    const midPtIdx = ~~(stage.points.length / 2);
                    return point = stage.points[midPtIdx].marker.getLatLng() ;  // Return point in middle position
                } else {    // Even number of points
                    const midSegIdx = ~~(stage.sections.length / 2);
                    const pts = stage.sections[midSegIdx].polyline.getLatLngs();
                    if (pts.length % 2 === 0) {
                        const midPtIdx = ~~(pts.length / 2) - 1;
                        return {    // Return point in the middle of the section in the middle position
                            lat: (pts[midPtIdx].lat + pts[midPtIdx + 1].lat) / 2, 
                            lng:  (pts[midPtIdx].lng + pts[midPtIdx + 1].lng) / 2
                        }
                    } else {
                        const midPtIdx = ~~(pts.length / 2);
                        return pts[midPtIdx];
                    }
                }
            } else if (stage.points && stage.points.length === 1)
                return stage.points[0].marker.getLatLng();
            else
                return null;
        }

        //------------------------------------------------------------------------------------------------------
        // Find position in the middle of the last but one section of the stage to display information about it
        //------------------------------------------------------------------------------------------------------
        function findNearbyPosition(stage) {
            if (stage.points && stage.points.length > 2) {
                const pts = stage.sections[stage.sections.length - 2].polyline.getLatLngs();
                if (pts.length % 2 === 0) {
                    const midPtIdx = ~~(pts.length / 2) - 1;
                    return {    // Return point in the middle of the section in the middle position
                        lat: (pts[midPtIdx].lat + pts[midPtIdx + 1].lat) / 2, 
                        lng:  (pts[midPtIdx].lng + pts[midPtIdx + 1].lng) / 2
                    }
                } else {
                    const midPtIdx = ~~(pts.length / 2);
                    return pts[midPtIdx];
                }
            } else if (stage.points && stage.points.length === 2) {
                const pts = stage.sections[0].polyline.getLatLngs();
                const quarterPtIdx = ~~(pts.length / 4);
                return pts[quarterPtIdx];
            } else if (stage.points && stage.points.length === 1)
                return stage.points[0].marker.getLatLng();
            else 
                return null;
        }
    }

    //**************
    // ONLINE HELP *
    //**************

    //--------------------------------
    // Prepare help content (english)
    //--------------------------------
    function getHelpContentEn() {
        return (`
<h1>GPX Route Planner</h1>
<p>The purpose of the application is to create walking, cycling, or driving routes by plotting them on a map. The routes created can be exported in GPX format, allowing them to be used next with a GPS or mobile navigation and guidance application.</p>
<p>The application only allows you to create or modify one route at a time. This route consists of:</p>
<ul>
<li>One or more stages. A stage is a journey that you plan to complete in one go or in one day. It consists of:
<ul>
<li>A starting point, an end point, and may also include waypoints.</li>
<li>One or more sections (curved or straight) corresponding to the paths connecting these points.</li>
</ul>
</li>
</ul>
<p>This application was developed entirely with open-source tools and services.</p>
<h2>Maps</h2>
<p>Maps are used to create routes (the route is plotted on the map).</p>
<p>The application offers several map styles:</p>
<ul>
<li>A topographic map (from OpenTopoMap and displayed by default) highlighting the natural features of the terrain (relief, waterways, coastlines, etc.) and showing contour lines. </li>
<li>A general map (from OpenStreetMap).</li>
<li>A general map (from OpenStreetMap) with place names in french.</li>
<li>A map with hiking trails (from Waymarked Trails).</li>
<li>A map with hiking trails (from Thunderforest Outdoors).</li>
<li>A map with cycling tracks (from Waymarked Trails).</li>
<li>A map with cycling tracks (from CyclOSM).</li>
<li>A map in the form of satellite views (from Esri).</li> 
</ul>
<p>You can zoom in and out on the maps using the mouse wheel or the + and - controls (displayed at the top left).</p>
<p>You can also move the map in any direction by dragging and dropping.</p>
<h2>Working modes</h2>
<p>The application offers several working modes:</p>
<ul>
<li>The “create/edit stage” mode, which allows you to create a new stage or edit an existing stage of the route.</li>
<li>The “create/edit interest place” mode, which allows you to create a interest place or edit an existing interest place.</li>
<li>The “supervision” mode: the stages and interest places of the route are displayed, but none are being edited. </li>
</ul>
<p>When you open the application, you are in stage create/edit mode, allowing you to create a first stage by adding points (and sections) to the map using the mouse.</p>
<ul>
<li>To switch to supervision mode, click the "Quit stage edition" button or press the Escape key.</li>
<li>To switch to create/edit interest place mode, click the "Start creating new interest place" button.</li>
<li>Once in supervision mode or create/edit interest place mode, to switch back to create/edit stage mode, either click the "Start creating new stage" button or double-click on the map (to create a new stage) or double-click on an existing stage (to edit it).</li>
</ul>
<h3>Create/edit stage mode</h3>
<p>This mode allows you to create a new stage or to edit an existing stage of the route. By clicking repeatedly on the map, points are added to the stage, with sections connecting them to the previous points. The other stages are displayed but cannot be modified. This is the default mode when the application is launched (you are supposed to start by creating a stage).</p>
<p>The edition actions available when creating/editing the stage are:</p>
<ul>
<li>Click on the map to add an additional point to the stage. If other points already exist, a section is also created to connect the previous point to this new point. The path used between these two points is determined by the chosen travel mode:
<ul>
<li>Hiking: Paths, trails and minor roads are preferred.</li>
<li>Hiking (rugged terrain): Like the previous profile, with a stronger preference for trails and rugged, sporty terrain.</li>
<li>Cycle touring: Comfortable and pleasant cycling routes. Dedicated cycling infrastructure is preferred, though unpaved sections may occasionally be used.</li>
<li>Cycle touring (safety): Like the previous profile, but with a stronger preference for safer routes.</li>
<li>Cycle touring (safety & cycle routes): Like the previous profile, but with a stronger preference for safer routes and official cycle routes.</li>
<li>Road cycling (fast): Uses paved roads that favor speed, excluding motorways. The shortest route is preferred.</li>
<li>Road cycling (low traffic): Like the previous profile, but avoiding high-traffic roads.</li>
<li>Road cycling (very low traffic): Like the previous profile, but with a stronger preference for roads with very little traffic.</li>
<li>Gravel: Intended for routes ridden on a gravel bike. Unpaved sections are accepted, but excessively difficult tracks (suitable only for mountain bikes) are avoided.</li>
<li>Mountain biking: Tracks and trails suitable for mountain biking are preferred.</li>
<li>Car (fastest way): Uses paved streets and major roads, favoring the fastest route.</li>
<li>Car (shortest way): Like the previous profile, but favoring the shortest route.</li>
<li>Car (avoid motorways): Like the previous profiles, but avoiding motorways.</li>
<li>Car (avoid tolls): Like the previous profiles, but avoiding toll roads or toll crossings.</li>
<li>-- crow --: Draws a route in a straight line between two points, whether or not a road or path exists.</li>
</ul>
For all pedestrian and cycling modes, routes are calculated using the BRouter routing service, while the Valhalla routing service is used for all automobile modes. In both cases, the resulting route consists of a sequence of connected line segments. In "crow" mode, the two points are simply connected by a straight-line segment.
<li>Double-click on a section of the stage to insert a new point.</li>
<li>Double-click on a point in the stage to delete it.</li>
<li>Drag and drop a point on the stage to move it.</li>
<li>Drag and drop a section of the stage to insert a new point and move it.</li>
<li>Click the "Set stage name" button or press the “n” key to assign a name to the stage.</li>
<li>Click the "Change stage color" button or press the “c” key to modify the color of the stage.</li>
<li>Click the "Reverse stage direction" button or press the "r" key to reverse the stage's direction.</li>
<li>Click the "Split stage" button or press the "s" key to split the stage into two stages at a place pointed with the mouse.</li>
<li>Click the "Merge stage with another one" button or press the "m" key to merge the stage with a nearby stage. To be eligible for merging, the other stages must:
<ul>
<li>Either have their end point less than 2 km from the start point of the edited stage. Such stages are candidates for merging <strong>before</strong> the edited stage and highlighted in green.</li>
<li>Or have their start point less than 2 km from the end point of the edited stage. Such stages are candidates for merging <strong>after</strong> the edited stage and highlighted in red.</li>
</ul> 
<li>Click the "Focus on stage" button or press the "f" key to focus the map on the edited stage.</li>
<li>Click the "Change stage position" button to move the stage forward or backward in the sequence of stages of the route. A dropdown menu then enables you to select the move direction: before, after, first or last.</li>
<li>Press the “b” key to move the stage before (one step backward in the list of stages).</li>
<li>Press the “a” key to move the stage after (one step forward in the list of stages).</li>
<li>Press the “u” key to delete the last point on the stage.</li>
<li>Press the “v” key to delete the first point on the stage.</li>
<li>Click the "Delete stage" button or press the “d” key to delete all points (and all sections) from the stage. This action also switches to supervision mode.</li>
<li>Click the "Quit stage edition" button or press the “Escape” key to finish creating/editing the stage and switch to supervision mode.</li>
</ul>
<p>And the global actions available are:</p>
<ul>
<li>Click the "Start creating a new stage" button or double-click on the map to finish creating/editing the current stage and switch to create/edit mode for a new stage.</li>
<li>Double-click on a point or section of another stage to finish creating/editing the current stage and switch to create/edit mode for that stage. </li>
<li>Click the "Start creating a new interest place" button to finish creating/editing the current stage and switch to create/edit mode for a new interest place. </li>
<li>Double-click on an interest place to finish creating/editing the current stage and switch to create/edit mode for that interest place. </li>
<li>Press the "?" key to display the address of the point on the map where the mouse cursor is located. </li>
<li>Press the "h" key to display the altitude of the point on the map where the mouse cursor is located. </li>
<li>Click the "Import route from GPX file" or press the "Ctrl + i" key combination to import additional stages and interest places from a GPX file (without deleting the stages and interest places already defined). </li>
<li>Click the "Export route to GPX file" or press the "Ctrl + e" key combination to export the route to a GPX file. </li>
<li>Click the "Focus on route" button or press the "Ctrl + f" key combination to focus the map on the route.</li>
<li>Click the "Undo last action" button or press the "Ctrl + z" key combination to undo the last action.</li>
<li>Click the "Redo last action" button or press the "Ctrl + y" key combination to redo the last action undone.</li>
<li>Click the "Reset route" button to reset the route (i.e., delete all the stages and interest places).</li>
<li>Click the "Help" button or press the "Ctrl + h" key combination to open the Help panel.</li>
</ul>
<h3>Create/edit interest place mode</h3>
<p>This mode allows you to create a new interest or to edit an existing interest place. By clicking repeatedly on the map, interest places are added on the map.</p>
<p>The edition actions available when creating/editing an interest place are:</p>
<ul>
<li>Click on the map to add an interest place. Only one interest place is edited at a time. If an interest place has already been created and is being edited, clicking on the map closes it, creates a new one and opens it in edition mode.</li>
<li>Double-click on the edited interest place to delete it. On the other hand, double-clicking on a non edited interest place opens it in edition mode.</li>
<li>Drag and drop an interest place on the map to move it.</li>
<li>Click the "Set interest place name" button or press the "n" key to assign a name to the interest place.</li>
<li>Click the "Change interest place color" button or press the "c" key to change the color of the interest place.</li>
<li>Click the "Reverse stage direction" button or press the "r" key to reverse the stage's direction.</li>
<li>Click the "Focus on interest place" button or press the "f" key to focus the map on the edited interest place.</li>
<li>Click the "Delete interest place" button or press the “d” key to delete the edited interest place. This action also switches to supervision mode.</li>
<li>Click the "Quit interest place edition" button or press the “Escape” key to finish creating/editing the interest place and switch to supervision mode. </li>
</ul>
<p>And the global actions available are:</p>
<ul>
<li>Click the "Start creating a new stage" button or double-click on the map to finish creating/editing the current interest place and switch to create/edit mode for a new stage. </li>
<li>Double-click on a point or section of a stage to finish creating/editing the current stage and switch to create/edit mode for that stage. </li>
<li>Click the "Start creating a new interest place" button to finish creating/editing the current interest place and switch to create/edit mode for a new interest place. </li>
<li>Double-click on another interest place to finish creating/editing the current interest place and switch to create/edit mode for that interest place. </li>
<li>Press the "?" key to display the address of the point on the map where the mouse cursor is located. </li>
<li>Press the "h" key to display the altitude of the point on the map where the mouse cursor is located. </li>
<li>Click the "Import route from GPX file" or press the "Ctrl + i" key combination to import additional stages and interest places from a GPX file (without deleting the stages and interest places already defined). </li>
<li>Click the "Export route to GPX file" or press the "Ctrl + e" key combination to export the route to a GPX file. </li>
<li>Click the "Focus on route" button or press the "Ctrl + f" key combination to focus the map on the route.</li>
<li>Click the "Undo last action" button or press the "Ctrl + z" key combination to undo the last action.</li>
<li>Click the "Redo last action" button or press the "Ctrl + y" key combination to redo the last action undone.</li>
<li>Click the "Reset route" button to reset the route (i.e., delete all the stages and interest places).</li>
<li>Click the "Help" button or press the "Ctrl + h" key combination to open the Help panel.</li>
</ul>
<h3>Supervision mode</h3>
<p>This mode allows you to view the stages and interest places of the route without any being created/edited. The start and end points of each stage are shown, but not the waypoints.</p> 
<p>The available actions are:</p>
<ul>
<li>Click the "Start creating a new stage" button or double-click on the map to switch to create/edit mode for a new stage. </li>
<li>Double-click on a point or section of a stage to switch to create/edit mode for that stage. </li>
<li>Click the "Start creating a new interest place" button to switch to create/edit mode for a new interest place. </li>
<li>Double-click on an interest place to switch to create/edit mode for that interest place. </li>
<li>Press the "?" key to display the address of the point on the map where the mouse cursor is located. </li>
<li>Press the "h" key to display the altitude of the point on the map where the mouse cursor is located. </li>
<li>Click the "Import route from GPX file" or press the "Ctrl + i" key combination to import additional stages and interest places from a GPX file (without deleting the stages and interest places already defined). </li>
<li>Click the "Export route to GPX file" or press the "Ctrl + e" key combination to export the route to a GPX file. </li>
<li>Click the "Focus on route" button or press the "Ctrl + f" key combination to focus the map on the route.</li>
<li>Click the "Undo last action" or press the "Ctrl + z" key combination to undo the last action.</li>
<li>Click the "Redo last action" or press the "Ctrl + y" key combination to redo the last action undone.</li>
<li>Click the "Reset route" to reset the route (i.e., delete all the stages and interest places).</li>
<li>Click the "Help" button or press the "Ctrl + h" key combination to open the Help panel.</li>
</ul>
<h2>Miscellaneous</h2>
<p>A geolocation function is provided (top left). It allows you to determine the user's position and center the map on it. The browser's Geolocation API is used for that purpose. </p>
<p>A location search function based on an address is provided (top left). It allows you to search for a location using a more or less detailed address and center the map on it. Several locations matching the search can be found and displayed in a list. Locations can also be searched via geographic coordinates using either the format: 45°10'20.0"N, 5°30'40.0"E, or the format: 45.172222, 5.511111. The Nominatim geocoding service is used for that purpose.</p>
<p>A Settings panel can be displayed by clicking on the three-bar icon on the left of the page title. Several options can be selected in this panel:</p>
<ul>
<li>The user interface language can be chosen: English (default) or French.</li>
<li>The measurement units can be chosen: metric (default) or imperial.</li>
<li>Components and information can be displayed or hidden for a stage or the whole route: 
<ul>
<li>Main menu</li>
<li>Geolocation tool</li>
<li>Location finder tool</li>
<li>Stage, interest places, and route information: name (stages and interest places), length, starting and finishing altitudes, and positive and negative elevation gains.</li>
<li>Stage or route profile, displayed as a graph.</li>
</ul>
<li>You can choose to use smaller markers for the start and end points of the stages. This can be useful if you decide to print the map.</li>
<li>You can choose to hide all other stages while editing a stage. This can be useful when many stages overlap.</li>
<li>You can choose the default color used to plot stages on the map.</li>
<li>When importing stages from GPX files, you can choose whether or not to apply the default stage color.</li>
<li>You can choose the default color used to display interest places on the map.</li>
</ul>
<p>A distance scale is included in the lower left corner.</p>
<p>While the mouse pointer moves on the map, its geographic coordinates are displayed in the lower right corner. The altitude is not displayed, but can be obtained by pressing the "h" key. </p>
        `);
    }

    //-------------------------------
    // Prepare help content (french)
    //-------------------------------
    function getHelpContentFr() {
        return (`
<h1>Planificateur d'Itinéraires GPX</h1>
<p>L'objectif de l'application et de créer des itinéraires piétons, cyclistes ou automobile en les traçant sur une carte. Les itinéraires créés peuvent être exportés en format GPX, ce qui permet de les utiliser ensuite avec un GPS ou une application mobile de navigation et de guidage.</p>
<p>L'application ne permet de créer ou modifier qu'un itinéraire à la fois. Cet itinéraire est composé :</p>
<ul>
<li>D'une ou plusieurs étapes. Une étape est un parcours que l'on prévoit de réaliser d'une traite ou en une journée. Elle est composée :
<ul>
<li>D'un point de départ, d'un point d'arrivée et peut comprendre aussi des points de passage.</li>
<li>D'une ou plusieurs sections (courbes ou droites) correspondant aux chemins reliant ces points.</li>
</ul>
</li>
</ul>
<p>Cette application a été entièrement réalisée avec des outils et services open-source.</p>
<h2>Cartes</h2>
<p>Des cartes servent de support à la création d'itinéraires (on trace l'itinéraire sur la carte).</p>
<p>Plusieurs styles de carte sont offerts par l'application :</p>
<ul>
<li>Une carte topographique (d'OpenTopoMap, présentée par défaut) mettant en évidence les caractéristiques naturelles du terrain (relief, cours d'eau, côtes...) et représentant les courbes de niveau.</li>
<li>Une carte généraliste (d'OpenStreetMap).</li>
<li>Une carte généraliste (d'OpenStreetMap) avec les noms de lieu en français.</li>
<li>Une carte avec des sentiers de randonnée (de Waymarked Trails).</li>
<li>Une carte avec des sentiers de randonnée (de Thunderforest Outdoors).</li>
<li>Une carte avec des pistes de cyclotourisme (de Waymarked Trails).</li>
<li>Une carte avec des pistes de cyclotourisme (de CyclOSM).</li>
<li>Une carte sous forme de vues satellite (d'Esri).</li> 
</ul>
<p>On peut zoomer et dézoomer les cartes en utilisant la molette de la souris ou les contrôles + et - (affichés en haut à gauche de la carte).</p>
<p>On peut aussi déplacer la carte dans toutes les directions par tirer-déposer.</p>
<h2>Modes de travail</h2>
<p>L'application offre plusieurs modes de travail :</p>
<ul>
<li>Le mode "création/modification d'étape", permettant de créer une nouvelle étape ou de modifier une étape existante de l'itinéraire.</li>
<li>Le mode "création/modification de lieu d'intérêt", permettant de créer un nouveau lieu d'intérêt ou de modifier un lieu d'intérêt existant.</li>
<li>Le mode "supervision" : les étapes et lieux d'intérêt de l'itinéraire sont affichés, mais aucun n'est en cours de modification.</li>
</ul>
<p>En ouvrant l'application, on est en mode création/modification d'étape, afin de créer une première étape en ajoutant des points (et des sections) sur la carte à l'aide de la souris.</p>
<ul>
<li>Pour passer en mode supervision, il faut cliquer le bouton "Quitter édition de l'étape" ou presser la touche Echappement</li>
<li>Pour repasser en mode création/modification de lieu d'intérêt, il faut soit cliquer sur le bouton "Démarrer création nouveau lieu d'intérêt".</li>
<li>Once in supervision mode or create/edit interest place mode, to switch back to create/edit stage mode, either click the "Start creating new stage" button or double-click on the map (to create a new stage) or double-click on an existing stage (to edit it)</li>
<li>Une fois en mode supervision ou en mode création/modification de lieu d'intérêt, pour retourner en mode création/modification d'étape, il faut soit cliquer sur le bouton "Démarrer création nouvelle étape" ou double-cliquer sur la carte (pour créer une nouvelle étape) ou double-cliquer sur une étape existante (pour la modifier)</li>
</ul>
<h3>Mode création/modification d'étape</h3>
<p>Ce mode permet de créer une nouvelle étape ou de modifier une étape existante de l'itinéraire. En cliquant de manière répétée sur la carte, on ajoute des points à l'étape, et des sections les reliant aux points précédents. Les autres étapes sont affichées, mais ne peuvent pas être modifiées. C'est le mode par défaut au lancement de l'application (on est censé commencer par créer une étape).</p>
<p>Les actions de modification disponibles en mode édition/modification d'étape sont :</p>
<ul>
<li>Cliquer sur la carte pour ajouter un point supplémentaire à l'étape en cours d'édition. Si d'autres points existent déjà, une section est aussi créée pour relier le point précédent à ce nouveau point. Le chemin utilisé entre ces deux points est déterminé par le mode de voyage choisi :
<ul>
<li>Randonnée pédestre : les chemins, sentiers et les petites routes sont choisis de préférence.</li>
<li>Randonnée pédestre (accidenté) : comme le précédent, en privilégiant les sentiers et les parcours accidentés et sportifs.</li>
<li>Cyclotourisme : parcours cyclistes confortables et agréables. Favorise les voies aménagées pour le vélo, mais des secteurs non goudronnés peuvent éventuellement être empruntés.</li>
<li>Cyclotourisme (sécurité): comme le précédent, en privilégiant les parcours offrant une meilleure sécurité.</li>
<li>Cyclotourisme (sécurité & véloroutes): comme les précédents, en privilégiant les parcours offrant une meilleure sécurité et empruntant des véloroutes.</li>
<li>Cyclisme sur route (rapide) : les routes goudronnées favorisant la vitesse sont utilisées, à l'exclusion des autoroutes. L'itinéraire le plus court est préféré.</li>
<li>Cyclisme sur route (trafic bas) : comme le précédent, en évitant les routes de trafic élevé.</li>
<li>Cyclisme sur route (trafic très bas) : comme le précédent, en privilégiant les routes de très faible trafic.</li>
<li>Gravel : destiné aux parcours avec un vélo de type "Gravel". Les sections non goudronnées sont acceptées, mais les chemins trop difficiles (reservés aux VTT) sont évités.</li>
<li>VTT : les chemins et sentiers praticables en VTT sont choisis de préférence.</li>
<li>Automobile (chemin le plus rapide) : les routes goudronnées et les grands axes sont utilisés et l'itinéraire le plus rapide est préféré.</li>
<li>Automobile (chemin le plus court) : comme le précédent, en privilégiant l'itinéraire le plus court.</li>
<li>Automobile (éviter les autoroutes) : comme les précédents, en évitant les autoroutes.</li>
<li>Automobile (éviter les péages) : comme les précédents, en évitant les péages.</li>
<li>-- vol d'oiseau -- : permet de tracer un parcours en ligne droite entre deux points, qu'il existe ou non un chemin.</li>
</ul>
Pour les modes de déplacement pédestres et cyclistes, les itinéraires sont calculés à l'aide du service de routage BRouter, tandis que les modes de déplacement automobiles utilisent le service de routage Valhalla. Dans les deux cas, l'itinéraire obtenu est constitué d'une succession de segments de droite contigus. En mode « vol d'oiseau », les deux points sont simplement reliés par un segment de droite.
</li>
<li>Double-cliquer sur une section de l'étape pour insérer un nouveau point.</li>
<li>Double-cliquer sur un point de l'étape pour le supprimer.</li>
<li>Tirer-déposer un point de l'étape pour le déplacer.</li>
<li>Tirer-déposer une section de l'étape pour insérer un nouveau point et le déplacer.</li>
<li>Cliquer sur le bouton "Attribuer un nom à l'étape" ou presser la touche "n" pour attribuer un nom à l'étape.</li>
<li>Cliquer sur le bouton "Modifier la couleur de l'étape" ou presser la touche "c" pour modifier la couleur de l'étape.</li>
<li>Cliquer sur le bouton "Inverser la direction de l'étape" ou presser la touche "r" pour inverser la direction de l'étape.</li>
<li>Cliquer sur le bouton "Partager l'étape en deux" ou presser la touche "s" pour partager l'étape en deux à un point désigné avec la souris.</li>
<li>Cliquer sur le bouton "Fusionner l'étape avec une autre" ou presser la touche "m" pour fusionner l'étape avec une autre étape voisine désignée avec la souris. Pour être éligibles à la fusion, les autres étapes doivent :
<ul>
<li>Soit avoir leur point d'arrivée distant de moins de 2 km du point de départ de l'étape en cours d'édition. De telles étapes sont candidates à la fusion <strong>avant</strong> l'étape éditée et mises en évidence par la couleur verte.</li>
<li>Soit avoir leur point de départ distant de moins de 2 km du point d'arrivée de l'étape en cours d'édition. De telles étapes sont candidates à la fusion <strong>après</strong> l'étape éditée et mises en évidence par la couleur rouge.</li>
</ul> 
<li>Cliquer sur le bouton "Focaliser sur l'étape" ou presser la touche "f" pour focaliser la carte sur l'étape en cours d'édition.</li>
<li>Cliquer sur le bouton "Modifier la position de l'étape" pour déplacer l'étape vers l'avant ou l'arrière dans la séquence des étapes de l'itinéraire. Un menu déroulant permet ensuite de choisir la direction du déplacement : avant, après, au début ou à la fin.</li>
<li>Presser la combinaison de touches "Ctrl + b" pour déplacer l'étape d'un pas vers l'arrière (dans la séquence des étapes).</li>
<li>Presser la combinaison de touches "Ctrl + a" pour déplacer l'étape d'un pas vers l'avant (dans la séquence des étapes).</li>
<li>Presser la touche "u" pour supprimer le dernier point de l'étape.</li>
<li>Presser la touche "v" pour supprimer le premier point de l'étape.</li>
<li>Cliquer sur le bouton "Supprimer l'étape" ou presser la touche "d" pour supprimer tous les points (et toutes les sections) de l'étape. Cette action fait également passer en mode supervision.</li>
<li>Cliquer sur le bouton "Quitter l'édition de l'étape" ou presser la touche "Echappement" pour terminer la création/modification de l'étape et passer en mode supervision.</li>
</ul>
<p>Et les actions générales disponibles sont:</p>
<ul>
<li>Cliquer sur le bouton "Démarrer la création d'une nouvelle étape" ou double-cliquer sur la carte pour terminer la création/modification de l'étape en cours et passer en mode création/modification d'une nouvelle étape.</li>
<li>Double-cliquer sur un point ou une section d'une autre étape pour terminer la création/modification de l'étape en cours et passer en mode édition/modification pour l'autre étape.</li>
<li>Cliquer sur le bouton "Démarrer la création d'un nouveau lieu d'intérêt" pour terminer la création/modification de l'étape en cours et passer en mode création/modification d'un nouveau lieu d'intérêt.</li>
<li>Double-cliquer sur un lieu d'intérêt pour terminer la création/modification de l'étape en cours et passer en mode édition/modification pour ce lieu d'intérêt.</li>
<li>Presser la touche "?" pour afficher l'adresse du point de la carte où se trouve le curseur de la souris. </li>
<li>Presser la touche "h" pour afficher l'altitude du point de la carte où se trouve le curseur de la souris. </li>
<li>Cliquer sur le boutton "Importer un itinéraire d'un fichier GPX" ou presser la combinaison de touches "Ctrl + i" pour importer de nouvelles étapes et lieux d'intérêt à partir d'un fichier GPX. Ces étapes et lieux d'intérêt s'ajoutent à ceux qui figurent déjà sur la carte.</li>
<li>Cliquer sur le bouton "Exporter l'itinéraire dans un fichier GPX" ou presser la combinaison de touches "Ctrl + e" pour exporter l'itinéraire en cours dans un fichier GPX.</li>
<li>Cliquer sur le bouton "Focaliser sur l'itinéraire" ou presser la combinaisson de touches "Ctrl + f" pour focaliser la carte sur l'itinéraire.</li>
<li>Cliquer sur le bouton "Défaire la dernière action" ou presser la combinaison de touches "Ctrl + z" pour défaire la dernière action.</li>
<li>Cliquer sur le bouton "Refaire la dernière action" ou presser la combinaison de touches "Ctrl + y" pour refaire la dernière action défaite.</li>
<li>Cliquer sur le bouton "Réinitialiser l'itinéraire" pour réinitialiser l'itinéraire (c'est-à-dire en supprimer toutes les étapes et lieux d'intérêt).</li>
<li>Cliquer sur le bouton "Aide" ou presser la combinaison de touches "Ctrl + h" pour ouvrir le panneau d'Aide.</li>
</ul>
<h3>Mode création/modification de lieu d'intérêt</h3>
<p>Ce mode permet de créer un nouveau lieu d'intérêt ou de modifier un lieu d'intérêt existant de l'itinéraire. En cliquant de manière répétée sur la carte, on ajoute des lieux d'intérêt sur la carte.</p>
<p>Les actions de modification disponibles en mode édition/modification de lieu d'intérêt sont :</p>
<ul>
<li>Cliquer sur la carte pour ajouter un lieu d'intérêt. Un seul lieu d'intérêt est en mode création/modification à la fois. Si un lieu d'intérêt a été créé et est en mode création/modification, cliquer sur la carte ferme ce mode pour ce lieu, crée un nouveau lieu d'intérêt et passe en mode création/modification pour ce nouveau lieu.</li>
<li>Double-cliquer sur le lieu d'intérêt en mode création/modification pour le supprimer.</li>
<li>Tirer-déposer un lieu d'intérêt pour le déplacer.</li>
<li>Cliquer sur le bouton "Attribuer nom au lieu d'intérêt" ou presser la touche "n" pour attribuer un nom au lieu d'intérêt.</li>
<li>Cliquer sur le bouton "Modifier la couleur du lieu d'intérêt" ou presser la touche "c" pour modifier la couleur du lieu d'intérêt.</li>
<li>Cliquer sur le bouton "Focaliser sur le lieu d'intérêt" ou presser la touche "f" pour focaliser la carte sur le lieu d'intérêt en mode créaation/modification.</li>
<li>Cliquer sur le bouton "Supprimer le lieu d'intérêt" ou presser la touche "d" pour supprimer le lieu d'intérêt. Cette action fait également passer en mode supervision.</li>
<li>Cliquer sur le bouton "Quitter l'édition du lieu d'intérêt" ou presser la touche "Echappement" pour terminer la création/modification du lieu d'intérêt et passer en mode supervision.</li>
</ul>
<p>Et les actions générales disponibles sont:</p>
<ul>
<li>Cliquer sur le bouton "Démarrer la création d'une nouvelle étape" ou double-cliquer sur la carte pour terminer la création/modification du lieu d'intérêt en cours de création/modification et passer en mode création/modification d'une nouvelle étape.</li>
<li>Double-cliquer sur un point ou une section d'une étape pour terminer la création/modification du lieu d'intérêt en cours et passer en mode édition/modification pour cette étape.</li>
<li>Cliquer sur le bouton "Démarrer la création d'un nouveu lieu d'intérêt" pour terminer la création/modification du lieu d'intérêt en cours et passer en mode création/modification d'un nouveau lieu d'intérêt.</li>
<li>Double-cliquer sur un lieu d'intérêt pour terminer la création/modification du lieu d'intérêt en cours et passer en mode édition/modification pour l'autre lieu d'intérêt.</li>
<li>Presser la touche "?" pour afficher l'adresse du point de la carte où se trouve le curseur de la souris. </li>
<li>Presser la touche "h" pour afficher l'altitude du point de la carte où se trouve le curseur de la souris. </li>
<li>Cliquer sur le boutton "Importer un itinéraire d'un fichier GPX" ou presser la combinaison de touches "Ctrl + i" pour importer de nouvelles étapes et lieux d'intérêt à partir d'un fichier GPX. Ces étapes et lieux d'intérêt s'ajoutent à ceux qui figurent déjà sur la carte.</li>
<li>Cliquer sur le bouton "Exporter l'itinéraire dans un fichier GPX" ou presser la combinaison de touches "Ctrl + e" pour exporter l'itinéraire en cours dans un fichier GPX.</li>
<li>Cliquer sur le bouton "Focaliser sur l'itinéraire" ou presser la combinaisson de touches "Ctrl + f" pour focaliser la carte sur l'itinéraire.</li>
<li>Cliquer sur le bouton "Défaire la dernière action" ou presser la combinaison de touches "Ctrl + z" pour défaire la dernière action.</li>
<li>Cliquer sur le bouton "Refaire la dernière action" ou presser la combinaison de touches "Ctrl + y" pour refaire la dernière action défaite.</li>
<li>Cliquer sur le bouton "Réinitialiser l'itinéraire" pour réinitialiser l'itinéraire (c'est-à-dire en supprimer toutes les étapes et lieux d'intérêt).</li>
<li>Cliquer sur le bouton "Aide" ou presser la combinaison de touches "Ctrl + h" pour ouvrir le panneau d'Aide.</li>
</ul>
<h3>Mode supervision</h3>
<p>Ce mode permet de visualiser les étapes et lieux d'intérêt de l'itinéraire sans qu'aucun ne soit en cours de création/modification. Les points de départ et d'arrivée de chaque étape sont représentés, mais pas les points de passage.</p> 
<p>Les actions disponibles sont :</p>
<ul>
<li>Cliquer sur le bouton "Démarrer la création d'une nouvelle étape" ou double-cliquer sur la carte pour passer en mode création/modification d'une nouvelle étape.</li>
<li>Double-cliquer sur un point ou une section d'une étape pour passer en mode édition/modification pour cette étape.</li>
<li>Cliquer sur le bouton "Démarrer la création d'un nouveau lieu d'intérêt" pour passer en mode création/modification d'un nouveau lieu d'intérêt.</li>
<li>Double-cliquer sur un lieu d'intérêt pour passer en mode édition/modification pour ce lieu d'intérêt.</li>
<li>Presser la touche "?" pour afficher l'adresse du point de la carte où se trouve le curseur de la souris. </li>
<li>Presser la touche "h" pour afficher l'altitude du point de la carte où se trouve le curseur de la souris. </li>
<li>Cliquer sur le bouton "Importer un itinéraire d'un fichier GPX" ou presser la combinaison de touches "Ctrl + i" pour importer de nouvelles étapes et lieux d'intérêt à partir d'un fichier GPX. Ces étapes et lieux d'intérêt s'ajoutent à ceux qui figurent déjà sur la carte.</li>
<li>Cliquer sur le bouton "Exporter l'itinéraire dans un fichier GPX" ou presser la combinaison de touches "Ctrl + e" pour exporter l'itinéraire en cours dans un fichier GPX.</li>
<li>Cliquer sur le bouton "Focaliser sur l'itinéraire" ou presser la combinaisson de touches "Ctrl + f" pour focaliser la carte sur l'itinéraire.</li>
<li>Cliquer sur le bouton "Défaire la dernière action" ou presser la combinaison de touches "Ctrl + z" pour défaire la dernière action.</li>
<li>Cliquer sur le bouton "Refaire la dernière action" ou presser la combinaison de touches "Ctrl + y" pour refaire la dernière action défaite.</li>
<li>Cliquer sur le bouton "Réinitialiser l'itinéraire" pour réinitialiser l'itinéraire (c'est-à-dire en supprimer toutes les étapes et lieux d'intérêt).</li>
<li>Cliquer sur le bouton "Aide" ou presser la touche "h" pour ouvrir le panneau d'Aide.</li>
</ul>
<h2>Divers</h2>
<p>Une fonction de géolocalisation est fournie (en haut à gauche). Elle permet de déterminer la position de l'utilisateur et de centrer la carte dessus. L'API de géolocalisation du navigateur est utilisée pour cela.</p>
<p>Une fonction de recherche de lieu à partir d'une adresse est fournie (en haut à gauche). Elle permet de rechercher un lieu à partir d'une adresse plus ou moins détaillée et de centrer la carte dessus. Plusieurs lieux correspondant à la recherche peuvent être trouvés et affichés sous forme de liste. Des lieux peuvent aussi être recherchés via des coordonnées geographiques en utilisant soit le format: 45°10'20.0"N, 5°30'40.0"E ou le format: 45.172222, 5.511111. Le service de géocodage Nominatim est utilisé pour cela.</p>
<p>Un panneau de Préférences peut être affiché en cliquant sur l'icone à trois barres à la gauche du titre de la page. Plusieurs options peuvent être sélectionnées dans ce panneau :</p>
<ul>
<li>La langue de l'interface utilisateur peut être choisie : anglais (par défaut) ou français.</li>
<li>Les unités de mesure peuvent être choisies : métriques (par default) ou impériales.</li>
<li>Des components et des informations peuvent être affichés ou cachés pour une étape ou l'ensemble de l'itinéraire: 
<ul>
<li>Menu principal</li>
<li>Outil de géolocalisation</li>
<li>Outil de recherche de lieu</li>
<li>Informations sur les étapes, les lieux d'intérêt et l'ensemble de l'itinéraire: nom (étapes et lieux d'intérêt), distance, altitudes de départ et d'arrivée et dénivelés positif et negatif.</li>
<li>Profil de l'étape ou de l'ensemble de l'itinéraire affiché comme graphe.</li>
</ul>
<li>Vous pouvez choisir d'utiliser des marqueurs plus petits pour représenter les points de début et de fin des étapes, ce qui peut être utile pour imprimer la carte.</li>
<li>Vous pouvez choisir de masquer toutes les autres étapes quand une étape est en cours d'édition, ce qui peut être utile si plusieurs étapes sont entrelacées.</li>
<li>La couleur par défaut utilisée pour représenter les étapes sur la carte peut être choisie.</li>
<li>Lors de l'importation d'étapes de fichiers GPX, on peut choisir ou non de leur imposer la couleur par défaut des étapes.</li>
<li>La couleur par défaut utilisée pour représenter les lieux d'intérêt sur la carte peut être choisie.</li>
</ul>
<p>Une échelle des distances est incluse dans le coin du bas gauche.</p>
<p>Pendant que le pointeur de la souris est déplacé sur la carte, ses coordonnées géographiques sont affichées dans le coin du bas droit. L'altitude n'est pas affichée, mais elle peut être obtenue en pressant la touche "h". </p>
        `);
    }
