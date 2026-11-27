const marcos = [
  ['1908', 'Uma tarde no Parque Municipal', 'Em 25 de março, um grupo de estudantes se reuniu no Parque Municipal de Belo Horizonte e fundou o clube que passaria a vestir Minas de preto e branco.', 'time.jpg', 'Registro histórico do acervo do Atlético'],
  ['2013', 'O grito que atravessou o Mineirão', 'Em 24 de julho, depois de uma final decidida nos pênaltis contra o Olimpia, Réver ergueu a primeira Libertadores do Galo.', 'libertadores.jpg', 'Réver com a taça da Libertadores'],
  ['2023', 'Uma casa para a Massa', 'Em 27 de agosto, Paulinho marcou os dois gols da vitória sobre o Santos na primeira partida oficial do Atlético na Arena MRV.', 'massa.jpg', 'Vista da Arena MRV em noite de jogo']
];
const seletor = document.querySelector('.anos');
function mostrar(indice) {
  const [ano, titulo, texto, foto, legenda] = marcos[indice];
  document.querySelector('#ano').textContent = ano;
  document.querySelector('#episodio').textContent = titulo;
  document.querySelector('#resumo').textContent = texto;
  const imagem = document.querySelector('#arquivo');
  imagem.src = 'assets/' + foto;
  imagem.alt = legenda;
  document.querySelector('#credito').textContent = legenda;
  Array.from(seletor.children).forEach((botao, i) => botao.setAttribute('aria-pressed', String(indice === i)));
}
marcos.forEach(([ano], indice) => {
  const botao = document.createElement('button');
  botao.textContent = ano;
  botao.addEventListener('click', () => mostrar(indice));
  seletor.append(botao);
});
mostrar(0);
