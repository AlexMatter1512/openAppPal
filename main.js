// =============================================================================
// API Configuration
// =============================================================================
const API_CONFIG = {
    baseUrl: "https://app.shaggyowl.com",
    endpoints: {
        login: "/funzioniapp/v407/loginApp",
        palinsesto: "/funzioniapp/v407/palinsesti",
        lista_prenotati: "/funzioniapp/v407/lista_prenotati",
        wod: "/funzioniapp/v407/getSessioniAllenamentoMulti"
    },
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
};

// =============================================================================
// Utility Functions
// =============================================================================
const formatDate = (date = new Date()) => 
    date.getFullYear() + '-' + 
    String(date.getMonth() + 1).padStart(2, '0') + '-' + 
    String(date.getDate()).padStart(2, '0');

const makeApiRequest = async (endpoint, payload) => {
    const url = API_CONFIG.baseUrl + API_CONFIG.endpoints[endpoint];
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: API_CONFIG.headers,
            body: new URLSearchParams(payload)
        });

        if (response.status !== 200) {
            const errorMsg = `${endpoint} failed with status ${response.status}`;
            console.error(errorMsg);
            throw new Error(errorMsg);
        }

        return await response.json();
    } catch (error) {
        console.error(`API request failed for ${endpoint}:`, error);
        throw error;
    }
};

// =============================================================================
// API Functions
// =============================================================================
const loginWithCredentials = async (email, password) => {
    const payload = {
        versione: "32",
        tipo: "web",
        pass: password,
        mail: email,
        langauge: "it"
    };

    const data = await makeApiRequest('login', payload);
    console.log("Login response:", data);
    return data.parametri.sessione.codice_sessione;
};

const getTodayPalinsestoClassIds = async (sessionId, id_sede) => {
    const payload = {
        id_sede,
        codice_sessione: sessionId,
        giorno: formatDate()
    };

    const data = await makeApiRequest('palinsesto', payload);
    const palinsesto = data.parametri.lista_risultati[0].giorni[0].orari_giorno;
    return palinsesto.map(orario => orario.id_orario_palinsesto);
};

const getPeopleInClass = async (sessionId, classId, id_sede) => {
    const payload = {
        id_sede,
        codice_sessione: sessionId,
        id_palinsesto: classId
    };

    const data = await makeApiRequest('lista_prenotati', payload);
    return data.lista_prenotati;
};

const getWod = async (sessionId, id_sede) => {
    const todayFormatted = formatDate();
    const payload = {
        id_sede,
        codice_sessione: sessionId,
        giorno: todayFormatted
    };

    const data = await makeApiRequest('wod', payload);
    const sessioni = data.parametri.lista_sessioni[0].giorni;
    const todaySession = sessioni.find(sessione => sessione.giorno === todayFormatted);
    
    if (!todaySession) {
        throw new Error("No WOD found for today");
    }

    return todaySession.sessioni_allenamento[0].testo_sessione;
};

// =============================================================================
// Browser Export
// =============================================================================
if (typeof window !== 'undefined') {
    Object.assign(window, {
        loginWithCredentials,
        getTodayPalinsestoClassIds,
        getPeopleInClass,
        getWod
    });
}