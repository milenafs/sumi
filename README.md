# Sumi

Controle de faltas para quem estuda na Unicamp. Cada matéria tem um limite de
faltas (75% de presença), e o Sumi mostra o quanto desse limite já foi usado.

- **Home** — as aulas de hoje. Arraste o card para a direita para marcar falta,
  para a esquerda para desmarcar.
- **Matéria** — informações, horários, medidor de faltas e o histórico com datas.
- **Perfil** — seus dados, a grade da semana e as notificações.

Os dados ficam só no celular (AsyncStorage). Não há login nem servidor.

## Rodando o projeto

```bash
npm install
npx expo start
```

As notificações só funcionam em um *development build* ou no APK — no Expo Go e
no navegador elas ficam desligadas.

## Baixar o APK

O build roda no GitHub Actions (`.github/workflows/android-apk.yml`):

- **Para um APK avulso:** aba *Actions* → *APK Android* → *Run workflow*. Quando
  terminar, o arquivo fica em *Artifacts* → `sumi-apk`.
- **Para um link permanente:** crie uma tag.

  ```bash
  git tag v1.0.0
  git push origin v1.0.0
  ```

  O APK é publicado como um GitHub Release.

O arquivo é assinado com a chave de debug do projeto — instala normalmente no
celular (é preciso permitir "instalar de fontes desconhecidas"), mas não serve
para publicar na Play Store.

## Dados do semestre

- `assets/data/subjects-catalog.json` — oferecimento da DAC, usado no
  autocomplete do código da matéria.
