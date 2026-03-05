// login
function login() {
    window.location.href = "home.html"
}

// register fake
function goHome() {
    window.location.href = "home.html"
}

// ir a pokedex
function goPokedex() {
    window.location.href = "pokedex.html"
}



// -------- SNORLAX HOME --------
if (window.location.pathname.includes("home.html")) {

    // traer snorlax directo de la api
    fetch("https://pokeapi.co/api/v2/pokemon/snorlax")
        .then(response => response.json())
        .then(data => {

            // imprimir card
            document.getElementById("pokemon").innerHTML = `
                <img src="${data.sprites.front_default}">
                <h2>${data.name.toUpperCase()}</h2>
                <p>ID: ${data.id}</p>
                <p>Type: ${data.types[0].type.name}</p>

                <!-- fun fact random -->
                <p>
                Snorlax consumes over 900 pounds of food daily and has a stomach capable of dissolving poison.
                </p>
            `
        })
}



// -------- POKEDEX --------

// guardar todos para poder filtrar
let allPokemon = []

if (window.location.pathname.includes("pokedex.html")) {

    // traer lista de pokemon
    fetch("https://pokeapi.co/api/v2/pokemon?limit=151")
        .then(response => response.json())
        .then(data => {

            // hacer fetch individual de cada pokemon
            let requests = data.results.map(p =>
                fetch(p.url).then(res => res.json())
            )

            Promise.all(requests).then(results => {

                // guardo todos
                allPokemon = results

                // pintar tabla
                renderTable(allPokemon)
            })
        })
}



// -------- PINTAR TABLA --------
function renderTable(list) {

    let container = document.getElementById("list")

    let table = "<table border='1'>"

    let count = 0

    table += "<tr>"

    list.forEach(p => {

        // solo primeros ataques
        let attacks = p.moves.slice(0,3).map(m => m.move.name).join(", ")

        // stats basicos
        let stats = p.stats.map(s => s.stat.name + ":" + s.base_stat).join(" ")

        table += `
        <td style="padding:10px; width:220px; vertical-align:top; text-align:center">

            <img src="${p.sprites.front_default}">

            <h3>${p.name.toUpperCase()}</h3>

            <p>ID: ${p.id}</p>

            <p>Type: ${p.types[0].type.name}</p>

            <!-- ataques -->
            <p><b>Attacks:</b> ${attacks}</p>

            <!-- stats -->
            <p><b>Stats:</b> ${stats}</p>

        </td>
        `

        count++

        // cada 5 pokemon nueva fila
        if (count % 5 === 0) {
            table += "</tr><tr>"
        }

    })

    table += "</tr></table>"

    container.innerHTML = table
}



// -------- BUSQUEDA Y FILTRO --------
function filterPokemon() {

    // texto de busqueda
    let search = document.getElementById("search").value.toLowerCase()

    // tipo seleccionado
    let type = document.getElementById("typeFilter").value

    let filtered = allPokemon.filter(p => {

        let matchName = p.name.includes(search)

        let matchType = type === "all" || p.types[0].type.name === type

        return matchName && matchType
    })

    renderTable(filtered)
}