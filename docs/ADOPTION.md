# Подтверждённое использование и активность

Срез 31 декабря 2026 года, UTC, **до открытия задач и PR по итогам аудита**.
Репозиторий [ceniLuis1790/EmpireAbat](https://github.com/ceniLuis1790/EmpireAbat)
публичный. Данные сверены через GitHub REST API и Git. Ссылки ниже показывают
текущее состояние и со временем могут измениться.

| Показатель | Наблюдение | Источник |
| --- | --- | --- |
| Звёзды | 1 от самого владельца | [Stargazers](https://github.com/ceniLuis1790/EmpireAbat/stargazers) |
| Форки | 0 | [Forks](https://github.com/ceniLuis1790/EmpireAbat/forks) |
| Участники основной ветки | 1 публичный участник, 2 коммита от 22 мая 2026 года | [Contributors](https://api.github.com/repos/ceniLuis1790/EmpireAbat/contributors), [история](https://github.com/ceniLuis1790/EmpireAbat/commits/1fc1fe3) |
| Ветки | 2, `main` и `chatgpt/abat-android-test` | [Branches](https://api.github.com/repos/ceniLuis1790/EmpireAbat/branches) |
| Issues без PR | Открытых 0, закрытых 0 | [Issues за все периоды](https://api.github.com/repos/ceniLuis1790/EmpireAbat/issues?state=all), исключены объекты с `pull_request` |
| Pull Requests | Один открытый черновик от владельца, закрытых 0. 27 дополнительных коммитов от 10 сентября, нет ревью и комментариев | [PR № 1](https://github.com/ceniLuis1790/EmpireAbat/pull/1) |
| GitHub Actions | 35 запусков сборки Android, 17 успешных и 18 с ошибками. Два запуска последней ревизии успешны | [Actions](https://api.github.com/repos/ceniLuis1790/EmpireAbat/actions/runs?per_page=100) |
| Релизы, теги и загрузки | 0 релизов и 0 тегов. Нет файлов релизов, для которых доступен счётчик скачиваний | [Releases](https://api.github.com/repos/ceniLuis1790/EmpireAbat/releases), [Tags](https://api.github.com/repos/ceniLuis1790/EmpireAbat/tags) |
| Клоны, просмотры, источники переходов | Нет доступных значений. GitHub вернул HTTP 403 для всех трёх запросов | [Insights → Traffic](https://github.com/ceniLuis1790/EmpireAbat/graphs/traffic) |
| Использование другими проектами | В индексируемых результатах GitHub на момент проверки не подтверждено | Поиск ниже |

В GitHub Search запрос `EmpireAbat in:name,description,readme` нашёл только
сам репозиторий. Поиски `EmpireAbat` в коде и отдельно в тексте Issues и PR
не дали совпадений. Название репозитория не обязательно встречается в тексте
его собственных задач. Индекс поиска неполон. Упоминания вне GitHub,
непубличные внедрения, число установок и учащихся неизвестны.

## Что удалось воспроизвести

Локальные сценарии — переход из меню в алфавит и обратно, дорожка заданий
и сборка первого пазла. Они демонстрируют функциональность приложения.
Подтверждённых внедрений в школах, зависимых проектов и независимых отзывов
нет в доступных источниках. [№ 2](https://github.com/ceniLuis1790/EmpireAbat/issues/2)
и [№ 3](https://github.com/ceniLuis1790/EmpireAbat/issues/3) созданы по результатам
этой проверки. Не включайте их и PR подготовки в показатели внешнего спроса.

## Как обновить данные

Из авторизованного GitHub CLI повторите запросы, запишите время, источник
и период наблюдения. При публикации используйте только согласованные агрегаты.

```sh
repo=repos/ceniLuis1790/EmpireAbat
gh api "$repo" --jq '{stargazers_count,forks_count,default_branch}'
gh api --paginate "$repo/issues?state=all" --jq '.[] | select(.pull_request == null) | [.number,.state]'
gh api --paginate "$repo/pulls?state=all" --jq '.[] | [.number,.state,.draft]'
gh api --paginate "$repo/releases" --jq '.[] | select(.draft == false) | [.tag_name, [.assets[].download_count]]'
gh api "$repo/traffic/views" --jq '{count,uniques}'
gh api "$repo/traffic/clones" --jq '{count,uniques}'
```

Сохраняйте границы 14-дневного окна GitHub Traffic. Не суммируйте уникальные
значения перекрывающихся периодов. Скачивания файлов, посещения, клоны и
запуски CI не измеряют число учащихся. Для каждого внешнего примера нужны
проверяемая ссылка или подтверждение с разрешением на публикацию, дата,
версия и описание конкретного применения.
