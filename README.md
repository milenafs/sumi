<p align="center">
  <img src="docs/icon.png" alt="Sumi" width="120" />
</p>

<h1 align="center">Sumi</h1>

<p align="center">
  <b>Chega de contar falta de cabeça.</b><br />
  O controle de faltas para quem estuda na Unicamp.
</p>

<p align="center">
  <a href="https://github.com/milenafs/sumi/releases/download/v1.1.0/sumi-1.1.0.apk">
    <img src="https://img.shields.io/badge/Baixar%20APK-Android-1f41bb?style=for-the-badge&logo=android&logoColor=white" alt="Baixar APK para Android" />
  </a>
</p>

<p align="center">
  <img src="docs/home.png" alt="Aulas de hoje" width="240" />
  &nbsp;
  <img src="docs/materia.png" alt="Medidor de faltas da matéria" width="240" />
  &nbsp;
  <img src="docs/perfil.png" alt="Grade da semana" width="240" />
</p>

## Por que o Sumi?

Reprovar por falta dói mais do que reprovar por nota: não tem prova de
recuperação. Cada matéria tem um limite (25% de ausência) e, lá pelo meio do
semestre, ninguém lembra mais quantas faltas já gastou.

O Sumi guarda essa conta por você e mostra, a qualquer hora, **quantas vezes
ainda dá para faltar**.

## O que ele faz

- **Suas aulas de hoje, num relance.** Horário, sala e quanto do limite de cada
  matéria já foi usado. Marque *Presente* ou *Faltei* direto no card.
- **Medidor de faltas.** Verde, amarelo, vermelho: você vê o perigo chegando
  antes dele chegar. A matéria mostra sua frequência atual contra o mínimo de 75%.
- **Aviso antes e depois da aula.** Uma notificação 10 minutos antes da aula
  começar e outra 15 minutos depois, perguntando se você faltou. Toque em
  *Faltei* e a falta já fica registrada.
- **Histórico com datas.** Cada falta guarda o dia, e você pode anotar o motivo.
- **Cadastro rápido.** Digite o código da matéria e o Sumi preenche nome, turma,
  professor e horários a partir do catálogo de oferecimento da DAC.
- **Grade da semana** no seu perfil, com uma cor para cada matéria.
- **A sua cor.** Escolha a cor do app em Configurações: telas, widget, resumo
  do semestre e o ícone no celular acompanham.
- **Faltas por aula ou por dia.** Dois blocos seguidos em salas diferentes
  contam como duas faltas ou como uma, você escolhe.
- **Backup.** Exporte e importe seus dados quando trocar de celular.

## Privacidade

Tudo fica **só no seu celular**. Não tem login, não tem servidor, não tem
anúncio, não tem rastreamento.

## Baixar

1. Abra a página de [**Releases**](https://github.com/milenafs/sumi/releases/latest)
   e baixe o arquivo `sumi-x.y.z.apk`.
2. Abra o arquivo no celular. Se o Android pedir, permita instalar apps de
   fontes desconhecidas.
3. Ao abrir o Sumi, aceite as notificações para receber os avisos de aula.

O Sumi verifica sozinho se há uma versão nova e avisa na tela inicial.

> Só para Android por enquanto. O app não está na Play Store.

## Para quem quer mexer no código

Feito com Expo, React Native e TypeScript.

```bash
npm install
npx expo start
```

As notificações só funcionam no APK ou em um *development build*. No Expo Go e
no navegador elas ficam desligadas.

O APK é gerado pelo GitHub Actions (`.github/workflows/android-apk.yml`). Para
publicar uma versão nova:

```bash
git tag -a v1.2.0 -m "O que mudou, para quem usa o app."
git push origin v1.2.0
```

O workflow compila o APK e o anexa a um GitHub Release. A versão do app vem da
tag, e tudo na `main` que fala da última versão é atualizado automaticamente
(depois, faça `git pull`): links de download, detalhes da página do app, versão
do app e o `release.json`, que faz o app avisar quem está desatualizado usando a
mensagem da tag. Ele usa a chave de debug
do projeto, o que basta para instalar direto no celular.

O catálogo de matérias do semestre fica em `assets/data/subjects-catalog.json`.

## Licença

[MIT](LICENSE)
