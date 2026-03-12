// login
function login() {
    window.location.href = "home.html"
}

// register 
function goHome() {
    window.location.href = "home.html"
}

// ir a pokedex
function goPokedex() {
    window.location.href = "pokedex.html"
}

// ir a batalla
function goBattle() {
    window.location.href = "battle.html"
}


//  SNORLAX HOME 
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



//  POKEDEX 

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



//   TABLA 
function renderTable(list) {

    let container = document.getElementById("list")

    let table = "<table border='1'>"

    let count = 0

    table += "<tr>"

    list.forEach(p => {

        //  ataques
        let attacks = p.moves.slice(0,3).map(m => m.move.name).join(", ")

        // stats 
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

        //  nueva fila
        if (count % 5 === 0) {
            table += "</tr><tr>"
        }

    })

    table += "</tr></table>"

    container.innerHTML = table
}



//  BUSQUEDA Y FILTRO 
function filterPokemon() {

    // busqueda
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
// POKEMON BATTLE


async function getPokemon(name) {

    let response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`)
    let data = await response.json()

    return {
        name: data.name,
        img: data.sprites.front_default,
        hp: 100,
        turns: 0
    }
}



async function startBattle() {

    let p1name = document.getElementById("pokemon1").value.toLowerCase()
    let p2name = document.getElementById("pokemon2").value.toLowerCase()

    if (!p1name || !p2name) {
        alert("choose 2 pokemon")
        return
    }

    let p1 = await getPokemon(p1name)
    let p2 = await getPokemon(p2name)

    fight(p1,p2)
}



function fight(p1,p2) {

    let log = document.getElementById("battleLog")

    log.innerHTML = ""

    let attacker = p1
    let defender = p2

    let turn = 1


    let interval = setInterval(()=>{

        attacker.turns++

        let action = Math.random()

        let damage = 0
        let text = ""


        // SPECIAL ATTACK (turn 3)
        if(action < 0.3 && attacker.turns >= 3){

            damage = 30
            text = attacker.name + " used SPECIAL ATTACK"

        }

        // SPECIAL DEFENSE (turn 2)
        else if(action < 0.5 && attacker.turns >= 2){

            damage = 0
            text = attacker.name + " used SPECIAL DEFENSE"

        }

        // NORMAL ATTACK
        else{

            damage = 15
            text = attacker.name + " used attack"

        }


        // FAIL CHANCE
        if(Math.random() < 0.15){

            damage = 0
            text += " but it FAILED"

        }


        defender.hp -= damage

        log.innerHTML += `
        <p>
        Turn ${turn}: ${text}
        → ${defender.name} HP: ${Math.max(defender.hp,0)}%
        </p>
        `


        // WINNER
        if(defender.hp <= 0){

            clearInterval(interval)

            document.getElementById("winnerText").innerText =
            attacker.name.toUpperCase() + " WINS"

            document.getElementById("winnerImg").src =
            attacker.img

            return
        }


        // swap turn
        let temp = attacker
        attacker = defender
        defender = temp

        turn++

    },1500)
}