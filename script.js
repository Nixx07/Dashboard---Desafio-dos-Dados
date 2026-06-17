const linhas = document.querySelectorAll('#tabelaInformacoesLogistica tr');
let totalAtrasadas = 0;
let empresas = [];
let desempenhos = [];
let empresasGrafico = [];
let medias = [];


let graficoEmpresasInstance = null;
let graficoRegioesInstance = null;

const regioes = {};
const transportadoras = {};

function processarDashboard(regiaoFiltrada = "todos"){
    totalAtrasadas = 0;
    let totalEntregasValidas = [];
    let regioesGrafico = [];
    let atrasosRegiao = [];

    document.querySelector("#corpoAtrasadas").innerHTML = "";
    
    linhas.forEach(linha => {
        const colunas = linha.querySelectorAll('td');
        const prazo = linha.querySelector('.prazo');
        const diasReais = linha.querySelector('.diasReais');
        const status = linha.querySelector('.status');
        

        if (!prazo || !diasReais || !status){
            return;
        }

        const prazoValor = Number(prazo.textContent);
        const diasReaisValor = Number(diasReais.textContent);
        const empresa = colunas[1].textContent;
        const regiao = colunas[2].textContent;

        if (regiaoFiltrada !== "todos" && regiao.toLowerCase() !== regiaoFiltrada.toLowerCase()){
            linha.style.display = "none";
            return;
        }else{
            linha.style.display = "";
        }

        totalEntregasValidas++;

        if (prazoValor >= diasReaisValor){
            status.textContent = "No prazo";
            status.style.background = "#3fac00"
        }else{
            status.textContent = "Atrasada";
            status.style.background = "#c90000";
            totalAtrasadas++;

            if (!regioes[regiao]){
                regioes[regiao] = 0;
            }

            regioes[regiao]++;
            const atraso = diasReaisValor - prazoValor;
            document.querySelector("#corpoAtrasadas").innerHTML += `
                <tr>
                    <td>${colunas[0].textContent}</td>
                    <td>${empresa}</td>
                    <td>${regiao}</td>
                    <td>${atraso}</td>
                </tr>
            `;
        }

        const desempenho = diasReaisValor - prazoValor  ;
        empresas.push(empresa);
        desempenhos.push(desempenho)

        if (!transportadoras[empresa]){
            transportadoras[empresa] = {
                soma: 0,
                quantidade: 0
            }
        }

        transportadoras[empresa].soma += desempenho;
        transportadoras[empresa].quantidade++;

    });
    document.querySelector(".totalEntregas").textContent = totalEntregasValidas
    document.querySelector(".atrasos").textContent = totalAtrasadas

    const porcentagemAtraso = totalEntregasValidas > 0 ? (totalAtrasadas / totalEntregasValidas) * 100 : 0;
    document.querySelector(".porcentagemDeAtraso").textContent = porcentagemAtraso.toFixed(1) + "%";

    for (const regiao in regioes){
        regioesGrafico.push(regiao);
        atrasosRegiao.push(regioes[regiao]);
    }

    let piorEmpresa = "";
    let maiorMedia = -Infinity;

    for (const empresa in transportadoras){
        const soma = transportadoras[empresa].soma;
        const quantidade = transportadoras[empresa].quantidade;
        const media = soma / quantidade;

        if(media>maiorMedia){
            maiorMedia = media;
            piorEmpresa = empresa;
        }
    }

    if(totalEntregasValidas > 0 && piorEmpresa !== "") {
        document.querySelector(".maiorProblema").textContent = `${piorEmpresa} possui o maior atraso médio de ${maiorMedia.toFixed(1)} dias`;
    } else {
        document.querySelector(".maiorProblema").textContent = "Nenhum dado ou atraso registrado para este filtro";
    }

    renderizarGraficos(empresasGrafico, medias, regioesGrafico, atrasosRegiao);
}

function Entregas(){
    const totalEntregas = linhas.length - 1;
    const entregasFeitas = document.querySelector(".totalEntregas");
    entregasFeitas.textContent = totalEntregas;
    const porcentagemAtraso = (totalAtrasadas / totalEntregas) * 100;
    document.querySelector(".porcentagemDeAtraso").textContent = porcentagemAtraso+"%";
}

processarDashboard();
Entregas();

let regioesGrafico = [];
let atrasosRegiao = [];

for (const empresa in transportadoras){
    const soma = transportadoras[empresa].soma;
    const quantidade = transportadoras[empresa].quantidade;
    const media = soma/quantidade
    empresasGrafico.push(empresa);
    medias.push(media);
}

let piorEmpresa = "";
let maiorMedia = -Infinity;

console.log(empresasGrafico);
console.log(medias);

function renderizarGraficos(empresasLabels, empresasDados, regioesLabels, regioesDados){
    if (graficoEmpresasInstance) graficoEmpresasInstance.destroy();
    if (graficoRegioesInstance) graficoRegioesInstance.destroy();

    graficoEmpresasInstance = new Chart(document.getElementById("grafico"), {
        type: "bar",
        data: {
            labels: empresasLabels,
            datasets: [{
                label: "Desempenho Médio",
                data: empresasDados,
                backgroundColor: "#f59e0b",
                borderRadius: 8,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#fff",
                        font: {
                            size: 16,
                            weight: "bold"
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: "#fff"
                    },
                    grid: {
                        color: "rgb(136, 136, 136)"
                    }
                },
                y: {
                    ticks: {
                        color: "rgb(255, 255, 255)"
                    },
                    grid: {
                        color: "rgb(136, 136, 136)"
                    }
                }
            }
        }
    });

    graficoRegioesInstance = new Chart(document.getElementById("graficoRegioes"), {
        type: "bar",
        data: {
            labels: regioesLabels,
            datasets: [{
                label: "Atrasos por Região",
                data: regioesDados,
                backgroundColor: "#f59e0b",
                borderRadius: 8,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#fff",
                        font: {
                            size: 16,
                            weight: "bold"
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: "#fff"
                    },
                    grid: {
                        color: "rgb(136, 136, 136)"
                    }
                },
                y: {
                    ticks: {
                        color: "rgb(255, 255, 255)"
                    },
                    grid: {
                        color: "rgb(136, 136, 136)"
                    }
                }
            }
        }
    });
}

const SeletorRegiao = document.getElementById("filtroRegiao");
SeletorRegiao.addEventListener("change", function(){
    const regiaoEscolhida = SeletorRegiao.value;
    processarDashboard(regiaoEscolhida);
});

processarDashboard("todos");