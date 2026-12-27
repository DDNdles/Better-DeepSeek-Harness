window.__ModuleLoader__.load({
  id: '@ddnoodles/dsh-office-annotate',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    const {
      useState, useEffect, useRef, useCallback, useMemo, Fragment,
    } = React;

    const PLUGIN_ID = 'dsh-office-annotate';
    const NS = 'dsh-office-annotate';
    const STYLE_ID = 'dsh-office-annotate/styles';
    const STORAGE_KEY = 'dsh-office-annotate.settings.v1';
    const MIN_SELECTION_PX = 12;
    const MAX_CROP_DIM = 1600;
    const MAX_SNIPPET_CHARS = 600;
    const UPLOAD_SETTLE_TIMEOUT_MS = 8000;

    const OFFICE_PREVIEW_SUFFIXES = ['/pdf', '/office', '/excel'];
    const OFFICE_EXTENSIONS = new Set([
      'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xlsx', 'xls', 'csv', 'tsv',
    ]);

    const DEFAULT_SETTINGS = Object.freeze({
      enabled: true,
      attachScreenshots: true,
      includeExtractedText: true,
      includeAllPreviews: false,
      showFloatingPill: true,
    });

    const LOCALES = {
      zh: {
        'pill.ask': '框选提要求',
        'pill.askCount': '已标注 {count} 处',
        'bar.instruction': '框选文档区域并提出修改要求',
        'bar.selected': '已选 {count} 处 · 继续框选或发送',
        'bar.cancel': '取消',
        'bar.fill': '填入输入框',
        'bar.send': '发送',
        'bar.sending': '发送中…',
        'bar.screenshotsOn': '已附带选区截图（点击切换）',
        'bar.screenshotsOff': '仅发送文字与坐标（点击开启截图）',
        'popover.placeholder': '描述要修改的内容或提出问题',
        'popover.save': '保存批注（Enter）',
        'popover.saveAndSend': '保存并发送（Ctrl+Enter）',
        'popover.delete': '删除选区',
        'popover.page': '第 {page} 页',
        'popover.sheet': '工作表 {sheet}',
        'popover.region': '选区 #{index}',
        'popover.screenshotReady': '已截取高清选区图',
        'toolbar.tooltip': '框选区域提要求',
        'shortcut.label': '切换文档框选批注模式',
        'shortcut.unavailable': '当前没有打开可标注的文档预览',
        'toast.filled': '已将 {count} 条批注填入输入框',
        'toast.filledWithShots': '已将 {count} 条批注及 {shots} 张选区截图填入输入框',
        'toast.sent': '已发送 {count} 条文档批注',
        'toast.sentTextFallback': '当前模型不支持图片，已改用纯文本坐标发送 {count} 条批注',
        'toast.sessionUnavailable': '当前会话不可写入，无法提交批注',
        'toast.emptyRequest': '请至少为一个选区填写修改要求',
        'prompt.headerSingle': '请针对文档 {file} 中以下框选区域进行处理：',
        'prompt.headerMulti': '请针对文档 {file} 中以下 {count} 个框选区域逐项处理：',
        'prompt.pageLoc': '第 {page} 页（区域 x {x1}%–{x2}%, y {y1}%–{y2}%）',
        'prompt.sheetLoc': '工作表「{sheet}」（区域 x {x1}%–{x2}%, y {y1}%–{y2}%）',
        'prompt.sheetCellLoc': '工作表「{sheet}」· {cell}（区域 x {x1}%–{x2}%, y {y1}%–{y2}%）',
        'prompt.genericLoc': '区域（x {x1}%–{x2}%, y {y1}%–{y2}%）',
        'prompt.selectedText': '选区文本',
        'prompt.screenshotRef': '对应截图：附件图 #{index}',
        'prompt.request': '修改/提问要求',
        'msg.annotationOne': '1 条批注',
        'msg.annotations': '{count} 条批注',
      },
      en: {
        'pill.ask': 'Ask for changes',
        'pill.askCount': '{count} annotated',
        'bar.instruction': 'Select content and ask for changes',
        'bar.selected': '{count} selected · Drag more or send',
        'bar.cancel': 'Cancel',
        'bar.fill': 'To input',
        'bar.send': 'Send',
        'bar.sending': 'Sending…',
        'bar.screenshotsOn': 'Attaching region screenshots (click to toggle)',
        'bar.screenshotsOff': 'Text & coordinates only (click to attach screenshots)',
        'popover.placeholder': 'Describe a change or ask a question',
        'popover.save': 'Save annotation (Enter)',
        'popover.saveAndSend': 'Save & send (Ctrl+Enter)',
        'popover.delete': 'Delete region',
        'popover.page': 'Page {page}',
        'popover.sheet': 'Sheet {sheet}',
        'popover.region': 'Region #{index}',
        'popover.screenshotReady': 'Region screenshot captured',
        'toolbar.tooltip': 'Ask for changes on document',
        'shortcut.label': 'Toggle document region annotations',
        'shortcut.unavailable': 'No annotatable document preview is open',
        'toast.filled': 'Inserted {count} annotation(s) into composer',
        'toast.filledWithShots': 'Inserted {count} annotation(s) with {shots} screenshot(s) into composer',
        'toast.sent': 'Sent {count} document annotation(s)',
        'toast.sentTextFallback': 'Model rejected images; sent {count} annotation(s) as text',
        'toast.sessionUnavailable': 'Current session is not writable',
        'toast.emptyRequest': 'Describe a change for at least one selected region',
        'prompt.headerSingle': 'Please address the following annotated region in {file}:',
        'prompt.headerMulti': 'Please address the following {count} annotated regions in {file}:',
        'prompt.pageLoc': 'Page {page} (region x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetLoc': 'Sheet "{sheet}" (region x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetCellLoc': 'Sheet "{sheet}" · {cell} (region x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.genericLoc': 'Region (x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.selectedText': 'Selected text',
        'prompt.screenshotRef': 'Screenshot: attached image #{index}',
        'prompt.request': 'Request',
        'msg.annotationOne': '1 annotation',
        'msg.annotations': '{count} annotations',
      },
      ja: {
        'pill.ask': '変更を依頼',
        'pill.askCount': '{count} 件の注釈',
        'bar.instruction': '範囲を選択して変更を依頼',
        'bar.selected': '{count} 件選択中 · 追加選択または送信',
        'bar.cancel': 'キャンセル',
        'bar.fill': '入力欄へ',
        'bar.send': '送信',
        'bar.sending': '送信中…',
        'bar.screenshotsOn': '範囲スクリーンショット添付中（クリックで切替）',
        'bar.screenshotsOff': 'テキストと座標のみ（クリックで画像添付）',
        'popover.placeholder': '変更内容や質問を入力してください',
        'popover.save': '注釈を保存 (Enter)',
        'popover.saveAndSend': '保存して送信 (Ctrl+Enter)',
        'popover.delete': '選択範囲を削除',
        'popover.page': '{page} ページ',
        'popover.sheet': 'シート {sheet}',
        'popover.region': '領域 #{index}',
        'popover.screenshotReady': '高解像度切り抜きを取得済み',
        'toolbar.tooltip': '範囲選択で変更を依頼',
        'shortcut.label': 'ドキュメント領域注釈を切替',
        'shortcut.unavailable': '注釈可能なドキュメントプレビューが開いていません',
        'toast.filled': '{count} 件の注釈を入力欄に挿入しました',
        'toast.filledWithShots': '{count} 件の注釈と {shots} 枚の画像を入力欄に挿入しました',
        'toast.sent': '{count} 件のドキュメント注釈を送信しました',
        'toast.sentTextFallback': '画像非対応のためテキストのみで {count} 件を送信しました',
        'toast.sessionUnavailable': '現在のセッションに書き込めません',
        'toast.emptyRequest': '少なくとも1つの領域に内容を入力してください',
        'prompt.headerSingle': '{file} の以下の選択領域について対応してください：',
        'prompt.headerMulti': '{file} の以下の {count} か所の選択領域について対応してください：',
        'prompt.pageLoc': '{page} ページ (領域 x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetLoc': 'シート「{sheet}」(領域 x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetCellLoc': 'シート「{sheet}」· {cell} (領域 x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.genericLoc': '領域 (x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.selectedText': '選択テキスト',
        'prompt.screenshotRef': 'スクリーンショット：添付画像 #{index}',
        'prompt.request': '依頼内容',
        'msg.annotationOne': '1 件の注釈',
        'msg.annotations': '{count} 件の注釈',
      },
      de: {
        'pill.ask': 'Änderungen anfragen',
        'pill.askCount': '{count} markiert',
        'bar.instruction': 'Inhalt auswählen und Änderungen anfragen',
        'bar.selected': '{count} ausgewählt · Weiter markieren oder senden',
        'bar.cancel': 'Abbrechen',
        'bar.fill': 'In Eingabe',
        'bar.send': 'Senden',
        'bar.sending': 'Wird gesendet…',
        'bar.screenshotsOn': 'Bereichs-Screenshots anhängen (zum Umschalten klicken)',
        'bar.screenshotsOff': 'Nur Text & Koordinaten (für Screenshots klicken)',
        'popover.placeholder': 'Änderung beschreiben oder Frage stellen',
        'popover.save': 'Notiz speichern (Enter)',
        'popover.saveAndSend': 'Speichern & senden (Ctrl+Enter)',
        'popover.delete': 'Bereich löschen',
        'popover.page': 'Seite {page}',
        'popover.sheet': 'Blatt {sheet}',
        'popover.region': 'Bereich #{index}',
        'popover.screenshotReady': 'Screenshot erfasst',
        'toolbar.tooltip': 'Bereich für Änderungen auswählen',
        'shortcut.label': 'Dokument-Annotation umschalten',
        'shortcut.unavailable': 'Keine annotierbare Dokumentvorschau geöffnet',
        'toast.filled': '{count} Annotation(en) in das Eingabefeld eingefügt',
        'toast.filledWithShots': '{count} Annotation(en) mit {shots} Screenshot(s) eingefügt',
        'toast.sent': '{count} Dokument-Annotation(en) gesendet',
        'toast.sentTextFallback': 'Modell lehnt Bilder ab; {count} Annotation(en) als Text gesendet',
        'toast.sessionUnavailable': 'Aktuelle Sitzung ist schreibgeschützt',
        'toast.emptyRequest': 'Bitte mindestens eine Änderung beschreiben',
        'prompt.headerSingle': 'Bitte bearbeite den markierten Bereich in {file}:',
        'prompt.headerMulti': 'Bitte bearbeite die folgenden {count} markierten Bereiche in {file}:',
        'prompt.pageLoc': 'Seite {page} (Bereich x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetLoc': 'Blatt „{sheet}“ (Bereich x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetCellLoc': 'Blatt „{sheet}“ · {cell} (Bereich x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.genericLoc': 'Bereich (x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.selectedText': 'Ausgewählter Text',
        'prompt.screenshotRef': 'Screenshot: angehängtes Bild #{index}',
        'prompt.request': 'Anfrage',
        'msg.annotationOne': '1 Anmerkung',
        'msg.annotations': '{count} Anmerkungen',
      },
      es: {
        'pill.ask': 'Pedir cambios',
        'pill.askCount': '{count} anotados',
        'bar.instruction': 'Selecciona contenido y pide cambios',
        'bar.selected': '{count} seleccionados · Arrastra más o envía',
        'bar.cancel': 'Cancelar',
        'bar.fill': 'Al editor',
        'bar.send': 'Enviar',
        'bar.sending': 'Enviando…',
        'bar.screenshotsOn': 'Adjuntando capturas de región (clic para cambiar)',
        'bar.screenshotsOff': 'Solo texto y coordenadas (clic para capturas)',
        'popover.placeholder': 'Describe un cambio o haz una pregunta',
        'popover.save': 'Guardar anotación (Enter)',
        'popover.saveAndSend': 'Guardar y enviar (Ctrl+Enter)',
        'popover.delete': 'Eliminar región',
        'popover.page': 'Página {page}',
        'popover.sheet': 'Hoja {sheet}',
        'popover.region': 'Región #{index}',
        'popover.screenshotReady': 'Captura de región lista',
        'toolbar.tooltip': 'Seleccionar región para pedir cambios',
        'shortcut.label': 'Alternar anotación de documentos',
        'shortcut.unavailable': 'No hay vista previa de documento abierta',
        'toast.filled': 'Se insertaron {count} anotación(es) en el editor',
        'toast.filledWithShots': 'Se insertaron {count} anotación(es) y {shots} captura(s)',
        'toast.sent': 'Se enviaron {count} anotación(es) del documento',
        'toast.sentTextFallback': 'El modelo rechazó imágenes; enviado como texto ({count})',
        'toast.sessionUnavailable': 'La sesión actual no admite envíos',
        'toast.emptyRequest': 'Describe un cambio en al menos una región',
        'prompt.headerSingle': 'Por favor atiende la siguiente región anotada en {file}:',
        'prompt.headerMulti': 'Por favor atiende las siguientes {count} regiones anotadas en {file}:',
        'prompt.pageLoc': 'Página {page} (región x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetLoc': 'Hoja "{sheet}" (región x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetCellLoc': 'Hoja "{sheet}" · {cell} (región x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.genericLoc': 'Región (x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.selectedText': 'Texto seleccionado',
        'prompt.screenshotRef': 'Captura: imagen adjunta #{index}',
        'prompt.request': 'Solicitud',
        'msg.annotationOne': '1 anotación',
        'msg.annotations': '{count} anotaciones',
      },
      fr: {
        'pill.ask': 'Demander des modifications',
        'pill.askCount': '{count} annotés',
        'bar.instruction': 'Sélectionnez une zone et demandez des modifications',
        'bar.selected': '{count} sélectionnés · Ajoutez ou envoyez',
        'bar.cancel': 'Annuler',
        'bar.fill': 'Insérer',
        'bar.send': 'Envoyer',
        'bar.sending': 'Envoi…',
        'bar.screenshotsOn': 'Captures de zone jointes (cliquer pour basculer)',
        'bar.screenshotsOff': 'Texte et coordonnées uniquement (cliquer pour joindre)',
        'popover.placeholder': 'Décrivez une modification ou posez une question',
        'popover.save': 'Enregistrer (Entrée)',
        'popover.saveAndSend': 'Enregistrer et envoyer (Ctrl+Entrée)',
        'popover.delete': 'Supprimer la zone',
        'popover.page': 'Page {page}',
        'popover.sheet': 'Feuille {sheet}',
        'popover.region': 'Zone #{index}',
        'popover.screenshotReady': 'Capture de zone prête',
        'toolbar.tooltip': 'Sélectionner une zone pour demander des modifications',
        'shortcut.label': 'Basculer le mode d’annotation de document',
        'shortcut.unavailable': 'Aucun aperçu de document annotable ouvert',
        'toast.filled': '{count} annotation(s) insérée(s) dans le champ',
        'toast.filledWithShots': '{count} annotation(s) et {shots} capture(s) insérées',
        'toast.sent': '{count} annotation(s) de document envoyée(s)',
        'toast.sentTextFallback': 'Images refusées par le modèle ; envoyé en texte ({count})',
        'toast.sessionUnavailable': 'La session actuelle est en lecture seule',
        'toast.emptyRequest': 'Décrivez au moins une modification',
        'prompt.headerSingle': 'Veuillez traiter la zone annotée suivante dans {file} :',
        'prompt.headerMulti': 'Veuillez traiter les {count} zones annotées suivantes dans {file} :',
        'prompt.pageLoc': 'Page {page} (zone x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetLoc': 'Feuille « {sheet} » (zone x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetCellLoc': 'Feuille « {sheet} » · {cell} (zone x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.genericLoc': 'Zone (x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.selectedText': 'Texte sélectionné',
        'prompt.screenshotRef': 'Capture : image jointe #{index}',
        'prompt.request': 'Demande',
        'msg.annotationOne': '1 annotation',
        'msg.annotations': '{count} annotations',
      },
      pt: {
        'pill.ask': 'Pedir alterações',
        'pill.askCount': '{count} anotados',
        'bar.instruction': 'Selecione o conteúdo e peça alterações',
        'bar.selected': '{count} selecionados · Selecione mais ou envie',
        'bar.cancel': 'Cancelar',
        'bar.fill': 'No campo',
        'bar.send': 'Enviar',
        'bar.sending': 'Enviando…',
        'bar.screenshotsOn': 'Anexando capturas de região (clique para alternar)',
        'bar.screenshotsOff': 'Apenas texto e coordenadas (clique para capturas)',
        'popover.placeholder': 'Descreva uma alteração ou faça uma pergunta',
        'popover.save': 'Salvar anotação (Enter)',
        'popover.saveAndSend': 'Salvar e enviar (Ctrl+Enter)',
        'popover.delete': 'Remover região',
        'popover.page': 'Página {page}',
        'popover.sheet': 'Planilha {sheet}',
        'popover.region': 'Região #{index}',
        'popover.screenshotReady': 'Captura pronta',
        'toolbar.tooltip': 'Selecionar região e pedir alterações',
        'shortcut.label': 'Alternar anotação de documentos',
        'shortcut.unavailable': 'Nenhuma visualização de documento aberta',
        'toast.filled': '{count} anotação(ões) inserida(s) no compositor',
        'toast.filledWithShots': '{count} anotação(ões) e {shots} captura(s) inseridas',
        'toast.sent': '{count} anotação(ões) enviada(s)',
        'toast.sentTextFallback': 'Modelo recusou imagens; enviado em texto ({count})',
        'toast.sessionUnavailable': 'Sessão atual indisponível para envio',
        'toast.emptyRequest': 'Descreva uma alteração para pelo menos uma região',
        'prompt.headerSingle': 'Por favor trate a seguinte região anotada em {file}:',
        'prompt.headerMulti': 'Por favor trate as seguintes {count} regiões anotadas em {file}:',
        'prompt.pageLoc': 'Página {page} (região x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetLoc': 'Planilha "{sheet}" (região x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetCellLoc': 'Planilha "{sheet}" · {cell} (região x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.genericLoc': 'Região (x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.selectedText': 'Texto selecionado',
        'prompt.screenshotRef': 'Captura: imagem anexada #{index}',
        'prompt.request': 'Solicitação',
        'msg.annotationOne': '1 anotação',
        'msg.annotations': '{count} anotações',
      },
      ru: {
        'pill.ask': 'Запросить правки',
        'pill.askCount': 'Отмечено: {count}',
        'bar.instruction': 'Выберите область и запросите правки',
        'bar.selected': 'Выбрано {count} · Добавьте ещё или отправьте',
        'bar.cancel': 'Отмена',
        'bar.fill': 'В поле ввода',
        'bar.send': 'Отправить',
        'bar.sending': 'Отправка…',
        'bar.screenshotsOn': 'Скриншоты областей прикрепляются (нажмите для переключения)',
        'bar.screenshotsOff': 'Только текст и координаты (нажмите для скриншотов)',
        'popover.placeholder': 'Опишите правку или задайте вопрос',
        'popover.save': 'Сохранить заметку (Enter)',
        'popover.saveAndSend': 'Сохранить и отправить (Ctrl+Enter)',
        'popover.delete': 'Удалить область',
        'popover.page': 'Стр. {page}',
        'popover.sheet': 'Лист {sheet}',
        'popover.region': 'Область #{index}',
        'popover.screenshotReady': 'Скриншот области готов',
        'toolbar.tooltip': 'Выбрать область документа для правок',
        'shortcut.label': 'Переключить режим аннотации документа',
        'shortcut.unavailable': 'Нет открытого предпросмотра документа',
        'toast.filled': 'Добавлено аннотаций в поле ввода: {count}',
        'toast.filledWithShots': 'Добавлено {count} аннот. и {shots} скриншот(ов) в поле ввода',
        'toast.sent': 'Отправлено аннотаций документа: {count}',
        'toast.sentTextFallback': 'Модель отклонила изображения; отправлено текстом ({count})',
        'toast.sessionUnavailable': 'Текущая сессия недоступна для записи',
        'toast.emptyRequest': 'Опишите правку хотя бы для одной области',
        'prompt.headerSingle': 'Пожалуйста, обработайте отмеченную область в файле {file}:',
        'prompt.headerMulti': 'Пожалуйста, обработайте следующие {count} отмеченных областей в файле {file}:',
        'prompt.pageLoc': 'Стр. {page} (область x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetLoc': 'Лист «{sheet}» (область x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.sheetCellLoc': 'Лист «{sheet}» · {cell} (область x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.genericLoc': 'Область (x {x1}%–{x2}%, y {y1}%–{y2}%)',
        'prompt.selectedText': 'Выбранный текст',
        'prompt.screenshotRef': 'Скриншот: вложение #{index}',
        'prompt.request': 'Запрос',
        'msg.annotationOne': '1 заметка',
        'msg.annotations': 'Заметок: {count}',
      },
    };

    /* ------------------------------------------------------------------ */
    /* Pure testable utilities                                            */
    /* ------------------------------------------------------------------ */

    function sanitizeSettings(raw) {
      const src = raw && typeof raw === 'object' ? raw : {};
      return {
        enabled: typeof src.enabled === 'boolean' ? src.enabled : DEFAULT_SETTINGS.enabled,
        attachScreenshots:
          typeof src.attachScreenshots === 'boolean'
            ? src.attachScreenshots
            : DEFAULT_SETTINGS.attachScreenshots,
        includeExtractedText:
          typeof src.includeExtractedText === 'boolean'
            ? src.includeExtractedText
            : DEFAULT_SETTINGS.includeExtractedText,
        includeAllPreviews:
          typeof src.includeAllPreviews === 'boolean'
            ? src.includeAllPreviews
            : DEFAULT_SETTINGS.includeAllPreviews,
        showFloatingPill:
          typeof src.showFloatingPill === 'boolean'
            ? src.showFloatingPill
            : DEFAULT_SETTINGS.showFloatingPill,
      };
    }

    function readSettings(storage) {
      try {
        const raw = storage?.getItem?.(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_SETTINGS };
        return sanitizeSettings(JSON.parse(raw));
      } catch {
        return { ...DEFAULT_SETTINGS };
      }
    }

    function writeSettings(storage, settings) {
      try {
        storage?.setItem?.(STORAGE_KEY, JSON.stringify(sanitizeSettings(settings)));
      } catch {
        // Ignore private browsing / quota errors.
      }
    }

    function resolveLang(rawLang) {
      if (typeof rawLang !== 'string' || !rawLang) return 'en';
      const base = rawLang.toLowerCase().split(/[-_]/)[0];
      return LOCALES[base] ? base : 'en';
    }

    function translate(lang, key, vars) {
      const code = resolveLang(lang);
      const table = LOCALES[code] || LOCALES.en;
      let text = table[key] ?? LOCALES.en[key] ?? key;
      if (vars && typeof vars === 'object') {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replaceAll(`{${k}}`, String(v));
        }
      }
      return text;
    }

    function getFileExtension(filePath) {
      if (typeof filePath !== 'string' || !filePath) return '';
      const slash = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'));
      const base = filePath.slice(slash + 1);
      const dot = base.lastIndexOf('.');
      if (dot <= 0) return '';
      return base.slice(dot + 1).toLowerCase();
    }

    function getFileBasename(filePath) {
      if (typeof filePath !== 'string' || !filePath) return 'document';
      const slash = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'));
      return filePath.slice(slash + 1) || filePath;
    }

    function isAnnotatableDocument(previewId, absolutePath, includeAllPreviews = false) {
      if (includeAllPreviews) return true;
      if (typeof previewId === 'string' && previewId.length > 0) {
        if (OFFICE_PREVIEW_SUFFIXES.some((suffix) => previewId.endsWith(suffix))) {
          return true;
        }
        return false;
      }
      return OFFICE_EXTENSIONS.has(getFileExtension(absolutePath));
    }

    function clamp01(value) {
      if (!Number.isFinite(value)) return 0;
      return Math.max(0, Math.min(1, value));
    }

    function normalizeSelectionRect(startX, startY, endX, endY, width, height, minPx = MIN_SELECTION_PX) {
      if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
        return null;
      }
      const x1 = Math.max(0, Math.min(width, Math.min(startX, endX)));
      const y1 = Math.max(0, Math.min(height, Math.min(startY, endY)));
      const x2 = Math.max(0, Math.min(width, Math.max(startX, endX)));
      const y2 = Math.max(0, Math.min(height, Math.max(startY, endY)));
      const pxW = x2 - x1;
      const pxH = y2 - y1;
      if (pxW < minPx || pxH < minPx) return null;
      return {
        x: clamp01(x1 / width),
        y: clamp01(y1 / height),
        w: clamp01(pxW / width),
        h: clamp01(pxH / height),
      };
    }

    function rectIntersectionRatio(itemRect, selRect) {
      if (!itemRect || !selRect) return 0;
      const itemW = Math.max(0, itemRect.right - itemRect.left);
      const itemH = Math.max(0, itemRect.bottom - itemRect.top);
      const itemArea = itemW * itemH;
      if (itemArea <= 0) return 0;
      const interLeft = Math.max(itemRect.left, selRect.left);
      const interTop = Math.max(itemRect.top, selRect.top);
      const interRight = Math.min(itemRect.right, selRect.right);
      const interBottom = Math.min(itemRect.bottom, selRect.bottom);
      const interW = Math.max(0, interRight - interLeft);
      const interH = Math.max(0, interBottom - interTop);
      return (interW * interH) / itemArea;
    }

    const CJK_CHAR = /[\u3000-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/;

    function joinLineTokens(tokens) {
      let out = '';
      for (const raw of tokens) {
        const piece = String(raw ?? '');
        if (!piece) continue;
        if (!out) {
          out = piece;
          continue;
        }
        const prev = out[out.length - 1];
        const next = piece[0];
        if (/\s/.test(prev) || /\s/.test(next)) {
          out += piece;
        } else if (CJK_CHAR.test(prev) || CJK_CHAR.test(next)) {
          out += piece;
        } else {
          out += ` ${piece}`;
        }
      }
      return out.replace(/[ \t]+/g, ' ').trim();
    }

    function assembleExtractedLines(items, maxChars = MAX_SNIPPET_CHARS) {
      if (!Array.isArray(items) || items.length === 0) return '';
      const valid = items
        .filter((it) => it && typeof it.text === 'string' && it.text.trim().length > 0)
        .map((it) => {
          const height = Math.max(1, it.height ?? (it.bottom - it.top));
          const midY = it.top + height / 2;
          return { ...it, height, midY };
        });
      if (valid.length === 0) return '';
      valid.sort((a, b) => a.midY - b.midY || a.left - b.left);

      const lines = [];
      for (const item of valid) {
        const lastLine = lines[lines.length - 1];
        if (lastLine) {
          const tolerance = Math.max(4, Math.min(lastLine.avgHeight, item.height) * 0.55);
          if (Math.abs(item.midY - lastLine.midY) <= tolerance) {
            lastLine.items.push(item);
            const n = lastLine.items.length;
            lastLine.midY = (lastLine.midY * (n - 1) + item.midY) / n;
            lastLine.avgHeight = (lastLine.avgHeight * (n - 1) + item.height) / n;
            continue;
          }
        }
        lines.push({
          midY: item.midY,
          avgHeight: item.height,
          items: [item],
        });
      }

      const rendered = lines
        .map((line) => {
          line.items.sort((a, b) => a.left - b.left);
          return joinLineTokens(line.items.map((it) => it.text.trim()));
        })
        .filter(Boolean)
        .join('\n')
        .trim();

      if (rendered.length <= maxChars) return rendered;
      return `${rendered.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
    }

    function relativizeDocumentPath(absolutePath, sessionCwd) {
      if (typeof absolutePath !== 'string' || !absolutePath) return '';
      const winAbs = /^[A-Za-z]:[/\\]/.test(absolutePath);
      const normPath = absolutePath.replaceAll('\\', '/');
      if (typeof sessionCwd !== 'string' || !sessionCwd) return normPath;
      const normCwd = sessionCwd.replaceAll('\\', '/').replace(/\/+$/, '');
      if (!normCwd) return normPath;
      const cmpPath = winAbs ? normPath.toLowerCase() : normPath;
      const cmpCwd = winAbs ? normCwd.toLowerCase() : normCwd;
      if (cmpPath === cmpCwd) return getFileBasename(normPath);
      if (cmpPath.startsWith(`${cmpCwd}/`)) {
        return normPath.slice(normCwd.length + 1);
      }
      return normPath;
    }

    function formatRegionLocation(annotation, lang = 'en') {
      if (annotation.page !== null && annotation.page !== undefined) {
        return translate(lang, 'popover.page', { page: annotation.page });
      }
      if (annotation.sheetName) {
        return annotation.cellRef
          ? `${annotation.sheetName} (${annotation.cellRef})`
          : annotation.sheetName;
      }
      return '';
    }

    function formatAnnotationsPrompt({
      absolutePath,
      sessionCwd,
      annotations,
      screenshotIndexById = new Map(),
      includeExtractedText = true,
      lang = 'en',
    }) {
      const items = (annotations || []).filter(
        (ann) => ann && typeof ann.comment === 'string' && ann.comment.trim().length > 0,
      );
      if (items.length === 0) return '';
      const displayPath = relativizeDocumentPath(absolutePath, sessionCwd) || getFileBasename(absolutePath);

      const blocks = items.map((ann) => {
        const loc = formatRegionLocation(ann, lang);
        const title = loc ? `${displayPath} · ${loc}` : displayPath;
        const lines = [title];
        const hasScreenshot = screenshotIndexById.has(ann.id);
        if (!hasScreenshot && includeExtractedText && ann.extractedText && ann.extractedText.trim()) {
          const singleLine = ann.extractedText.trim().replace(/\s+/g, ' ');
          lines.push(`> ${singleLine}`);
        }
        lines.push(ann.comment.trim());
        return lines.join('\n');
      });
      return blocks.join('\n\n');
    }

    const ANNOTATION_HEADER_RE = /^([^\n<>|"*?]+\.(?:pdf|docx?|pptx?|xlsx?|csv|tsv|png|jpe?g|webp|gif|svg|html?|md|markdown)) · ([^\n]+)$/i;

    function parseAnnotationEntry(block) {
      if (!block) return null;
      const lines = block.split('\n');
      if (lines.length < 2) return null;
      const m = ANNOTATION_HEADER_RE.exec(lines[0].trim());
      if (!m) return null;
      const file = m[1].trim();
      const location = m[2].trim();
      let cursor = 1;
      const quoteLines = [];
      while (cursor < lines.length && lines[cursor].startsWith('>')) {
        quoteLines.push(lines[cursor].replace(/^>\s?/, '').trim());
        cursor += 1;
      }
      const comment = lines.slice(cursor).join('\n').trim();
      if (!comment) return null;
      return {
        file,
        baseName: getFileBasename(file),
        ext: getFileExtension(file),
        location,
        quote: quoteLines.join(' ').trim(),
        comment,
      };
    }

    function matchOfficeAnnotationsUserText(text, from = 0) {
      if (typeof text !== 'string' || !text || from >= text.length) return undefined;
      let lineStart = from === 0 ? 0 : text.indexOf('\n', from - 1);
      if (from > 0 && text[from - 1] === '\n') lineStart = from;
      else if (from > 0) lineStart = lineStart < 0 ? text.length : lineStart + 1;

      while (lineStart < text.length) {
        const nextNl = text.indexOf('\n', lineStart);
        const firstLine = nextNl < 0 ? text.slice(lineStart) : text.slice(lineStart, nextNl);
        if (ANNOTATION_HEADER_RE.test(firstLine.trim())) {
          const items = [];
          let pos = lineStart;
          let end = lineStart;
          while (pos < text.length) {
            const sepIdx = text.indexOf('\n\n', pos);
            const blockEnd = sepIdx < 0 ? text.length : sepIdx;
            const entry = parseAnnotationEntry(text.slice(pos, blockEnd));
            if (!entry) break;
            items.push(entry);
            end = blockEnd;
            if (sepIdx < 0) break;
            pos = sepIdx + 2;
            while (pos < text.length && text[pos] === '\n') pos += 1;
          }
          if (items.length > 0 && end > lineStart) {
            const standalone = text.slice(0, lineStart).trim() === '' && text.slice(end).trim() === '';
            return {
              id: 'office-annotate',
              start: lineStart,
              end,
              data: { standalone, items },
            };
          }
        }
        if (nextNl < 0) break;
        lineStart = nextNl + 1;
      }
      return undefined;
    }

    const OFFICE_ANNOTATE_USER_TEXT_RULE = {
      id: 'office-annotate',
      order: 20,
      match(text, from) {
        return matchOfficeAnnotationsUserText(text, from);
      },
    };

    function computePopoverPlacement(rect) {
      const nearTop = rect.y < 0.16;
      const centerX = rect.x + rect.w / 2;
      let horizontal = 'center';
      if (centerX < 0.32) horizontal = 'left';
      else if (centerX > 0.68) horizontal = 'right';
      return {
        vertical: nearTop ? 'below' : 'above',
        horizontal,
      };
    }

    function buildScreenshotFilename(absolutePath, annotation, index) {
      const base = getFileBasename(absolutePath)
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-zA-Z0-9._-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 36) || 'document';
      const loc = annotation.page != null
        ? `p${annotation.page}`
        : annotation.sheetName
          ? annotation.sheetName.replace(/[^a-zA-Z0-9_-]+/g, '').slice(0, 16) || 'sheet'
          : 'region';
      return `${base}-${loc}-mark${index}.png`;
    }

    function isMacPlatform() {
      if (typeof navigator === 'undefined') return false;
      const plat = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '';
      return /mac|darwin/i.test(plat);
    }

    function formatShortcutBadge() {
      return isMacPlatform() ? '⌘ ⇧ X' : 'Ctrl Shift X';
    }

    /* ------------------------------------------------------------------ */
    /* DOM extraction & high-DPI canvas cropping                          */
    /* ------------------------------------------------------------------ */

    function extractTextInSelection(surfaceEl, rect) {
      if (!surfaceEl || !rect) return '';
      const surfaceBounds = surfaceEl.getBoundingClientRect();
      if (surfaceBounds.width <= 0 || surfaceBounds.height <= 0) return '';
      const selBounds = {
        left: surfaceBounds.left + rect.x * surfaceBounds.width,
        top: surfaceBounds.top + rect.y * surfaceBounds.height,
        right: surfaceBounds.left + (rect.x + rect.w) * surfaceBounds.width,
        bottom: surfaceBounds.top + (rect.y + rect.h) * surfaceBounds.height,
      };

      const textLayer = surfaceEl.querySelector('[data-pdf-text], .textLayer');
      if (textLayer) {
        const spans = textLayer.querySelectorAll('span');
        const hits = [];
        for (const span of spans) {
          if (span.childElementCount > 0) continue;
          const raw = span.textContent;
          if (!raw || !raw.trim()) continue;
          const b = span.getBoundingClientRect();
          if (b.width <= 0 || b.height <= 0) continue;
          if (rectIntersectionRatio(b, selBounds) >= 0.22) {
            hits.push({
              text: raw,
              left: b.left,
              top: b.top,
              right: b.right,
              bottom: b.bottom,
              height: b.height,
            });
          }
        }
        return assembleExtractedLines(hits);
      }

      // Excel formula bar / cell value fallback
      if (surfaceEl.hasAttribute('data-excel-preview')) {
        const formulaInput = surfaceEl.querySelector(
          '.fortune-formula-box-input, [class*="formula"] input, [class*="fx-input"], #luckysheet-functionbox-cell',
        );
        const val = (formulaInput?.textContent || formulaInput?.value || '').trim();
        return val.slice(0, MAX_SNIPPET_CHARS);
      }

      return '';
    }

    function readExcelContext(surfaceEl) {
      if (!surfaceEl || !surfaceEl.hasAttribute('data-excel-preview')) {
        return { sheetName: null, cellRef: null };
      }
      const activeTab = surfaceEl.querySelector(
        '.fortune-sheet-tab-active, .luckysheet-sheets-item-active, [class*="sheet-tab"][class*="active"]',
      );
      const sheetName = (activeTab?.textContent || '').trim() || 'Sheet1';
      const nameBox = surfaceEl.querySelector(
        '.fortune-name-box, .fortune-sheet-name-box, [class*="name-box"]',
      );
      const cellRef = (nameBox?.textContent || nameBox?.value || '').trim() || null;
      return { sheetName, cellRef };
    }

    async function captureSurfaceCrop(surfaceEl, rect, filename) {
      if (!surfaceEl || !rect || typeof document === 'undefined') return null;
      const surfaceBounds = surfaceEl.getBoundingClientRect();
      if (surfaceBounds.width <= 0 || surfaceBounds.height <= 0) return null;

      const selLeft = surfaceBounds.left + rect.x * surfaceBounds.width;
      const selTop = surfaceBounds.top + rect.y * surfaceBounds.height;
      const selRight = surfaceBounds.left + (rect.x + rect.w) * surfaceBounds.width;
      const selBottom = surfaceBounds.top + (rect.y + rect.h) * surfaceBounds.height;

      // Pick the largest visible canvas or image inside the surface that overlaps selection
      const candidates = [
        ...surfaceEl.querySelectorAll('canvas'),
        ...surfaceEl.querySelectorAll('img'),
      ];
      let best = null;
      let bestArea = 0;
      for (const el of candidates) {
        if (el.closest('[data-dsh-oa]')) continue;
        const b = el.getBoundingClientRect();
        if (b.width <= 0 || b.height <= 0) continue;
        const interW = Math.max(0, Math.min(selRight, b.right) - Math.max(selLeft, b.left));
        const interH = Math.max(0, Math.min(selBottom, b.bottom) - Math.max(selTop, b.top));
        const area = interW * interH;
        if (area > bestArea) {
          bestArea = area;
          best = { el, bounds: b };
        }
      }
      if (!best) return null;

      const { el, bounds } = best;
      const isCanvas = el.tagName === 'CANVAS';
      const natW = isCanvas ? el.width : el.naturalWidth;
      const natH = isCanvas ? el.height : el.naturalHeight;
      if (!natW || !natH) return null;

      const interLeft = Math.max(selLeft, bounds.left);
      const interTop = Math.max(selTop, bounds.top);
      const interRight = Math.min(selRight, bounds.right);
      const interBottom = Math.min(selBottom, bounds.bottom);
      if (interRight <= interLeft || interBottom <= interTop) return null;

      const scaleX = natW / bounds.width;
      const scaleY = natH / bounds.height;
      const padCssX = 14;
      const padCssY = 26;
      const rawSelLeft = (interLeft - bounds.left) * scaleX;
      const rawSelTop = (interTop - bounds.top) * scaleY;
      const rawSelRight = (interRight - bounds.left) * scaleX;
      const rawSelBottom = (interBottom - bounds.top) * scaleY;

      const sx = Math.max(0, Math.floor(rawSelLeft - padCssX * scaleX));
      const sy = Math.max(0, Math.floor(rawSelTop - padCssY * scaleY));
      const ex = Math.min(natW, Math.ceil(rawSelRight + padCssX * scaleX));
      const ey = Math.min(natH, Math.ceil(rawSelBottom + padCssY * scaleY));
      const sw = Math.max(1, ex - sx);
      const sh = Math.max(1, ey - sy);

      const downscale = Math.min(1, MAX_CROP_DIM / Math.max(sw, sh));
      const outW = Math.max(1, Math.round(sw * downscale));
      const outH = Math.max(1, Math.round(sh * downscale));

      try {
        const out = document.createElement('canvas');
        out.width = outW;
        out.height = outH;
        const g = out.getContext('2d');
        if (!g) return null;
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, outW, outH);
        g.drawImage(el, sx, sy, sw, sh, 0, 0, outW, outH);

        // Draw crisp blue selection boundary around the exact marked region inside the context crop
        const bx = (rawSelLeft - sx) * downscale;
        const by = (rawSelTop - sy) * downscale;
        const bw = Math.max(2, (rawSelRight - rawSelLeft) * downscale);
        const bh = Math.max(2, (rawSelBottom - rawSelTop) * downscale);
        const lineW = Math.max(2, Math.min(4, Math.round(2 * Math.min(scaleX, scaleY) * downscale)));
        g.save();
        g.strokeStyle = '#2563eb';
        g.lineWidth = lineW;
        g.strokeRect(
          Math.max(lineW / 2, bx),
          Math.max(lineW / 2, by),
          Math.min(outW - lineW, bw),
          Math.min(outH - lineW, bh),
        );
        g.restore();

        const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
        if (!blob) return null;
        const file = new File([blob], filename, { type: 'image/png' });
        const previewUrl = URL.createObjectURL(blob);
        return { file, previewUrl, width: outW, height: outH };
      } catch {
        return null;
      }
    }

    function discoverSurfaces(previewRoot, previewId, includeAll) {
      if (!previewRoot) return [];
      const content = previewRoot.querySelector('[data-textpreview-content]');
      if (!content) return [];

      const pdfPages = content.querySelectorAll('[data-pdf-page]');
      if (pdfPages.length > 0) {
        const surfaces = [];
        for (const pageEl of pdfPages) {
          const surfaceEl = pageEl.querySelector('[data-document-zoom-surface]');
          if (!surfaceEl || surfaceEl.hidden) continue;
          const pageNum = Number(pageEl.getAttribute('data-pdf-page')) || surfaces.length + 1;
          surfaces.push({
            id: `pdf-page-${pageNum}`,
            kind: 'pdf-page',
            page: pageNum,
            element: surfaceEl,
          });
        }
        return surfaces;
      }

      // DSH 0.4+ PDF.js preview DOM (`[data-pdf-preview] .page[data-page-number]`)
      const pdfPreviewRoot = content.querySelector('[data-pdf-preview]');
      if (pdfPreviewRoot) {
        const pdfJsPages = pdfPreviewRoot.querySelectorAll('.page[data-page-number], [data-page-number]');
        if (pdfJsPages.length > 0) {
          const surfaces = [];
          const seen = new Set();
          for (const pageEl of pdfJsPages) {
            if (pageEl.hidden || pageEl.hasAttribute('data-pdf-page-failed')) continue;
            const surfaceEl = pageEl.querySelector('[data-document-zoom-surface]') || pageEl;
            if (!surfaceEl || surfaceEl.hidden || seen.has(surfaceEl)) continue;
            seen.add(surfaceEl);
            const pageNum = Number(pageEl.getAttribute('data-page-number')) || surfaces.length + 1;
            surfaces.push({
              id: `pdf-page-${pageNum}`,
              kind: 'pdf-page',
              page: pageNum,
              element: surfaceEl,
            });
          }
          if (surfaces.length > 0) return surfaces;
        }
      }

      const excelEl = content.querySelector('[data-excel-preview]');
      if (excelEl) {
        return [{
          id: 'excel-preview',
          kind: 'excel',
          page: null,
          element: excelEl,
        }];
      }

      if (includeAll || (previewId && previewId.endsWith('/image'))) {
        const body = content.querySelector('[data-textpreview-body]');
        if (body) {
          return [{
            id: 'generic-body',
            kind: 'generic',
            page: null,
            element: body,
          }];
        }
      }
      return [];
    }

    function isZoomControlsVisible(previewRoot) {
      if (!previewRoot) return false;
      const controls = previewRoot.querySelector('[data-document-zoom-controls]');
      if (controls) {
        return controls.hasAttribute('data-document-zoom-visible');
      }
      return false;
    }

    /* ------------------------------------------------------------------ */
    /* Delivery to DSH Composer & Conversation                            */
    /* ------------------------------------------------------------------ */

    function waitForDraftUploads(conversation, draftIds, timeoutMs = UPLOAD_SETTLE_TIMEOUT_MS) {
      if (!draftIds.length || !conversation?.fileUploads?.getSnapshot) {
        return Promise.resolve({ readyIds: draftIds, failedIds: [] });
      }
      const inspect = () => {
        const snap = conversation.fileUploads.getSnapshot() || {};
        const readyIds = [];
        const failedIds = [];
        let pending = false;
        for (const id of draftIds) {
          const entry = snap[id];
          if (!entry || entry.status === 'ready') readyIds.push(id);
          else if (entry.status === 'error') failedIds.push(id);
          else pending = true;
        }
        return { readyIds, failedIds, pending };
      };
      const first = inspect();
      if (!first.pending) return Promise.resolve(first);

      return new Promise((resolve) => {
        let settled = false;
        let unsub = null;
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          try { unsub?.(); } catch {}
          resolve(inspect());
        };
        const timer = setTimeout(finish, timeoutMs);
        if (typeof conversation.fileUploads.subscribe === 'function') {
          unsub = conversation.fileUploads.subscribe(() => {
            if (!inspect().pending) finish();
          });
        }
      });
    }

    async function deliverAnnotations({
      ctx,
      sessionId,
      absolutePath,
      annotations,
      mode,
      settings,
      lang,
    }) {
      const valid = (annotations || []).filter(
        (ann) => ann && typeof ann.comment === 'string' && ann.comment.trim().length > 0,
      );
      if (valid.length === 0) {
        return { ok: false, reason: 'empty' };
      }

      const binding = ctx.sessions?.binding?.(sessionId);
      if (!binding || !binding.session) {
        return { ok: false, reason: 'sessionUnavailable' };
      }
      const sessionSnap = binding.session.getSnapshot?.();
      if (sessionSnap?.removed) {
        return { ok: false, reason: 'sessionUnavailable' };
      }
      if (sessionSnap?.subagent !== null && sessionSnap?.subagent !== undefined
        && sessionSnap.subagent.address?.mode !== 'continuable') {
        return { ok: false, reason: 'sessionUnavailable' };
      }

      const listSnap = ctx.sessions?.list?.getSnapshot?.();
      const sessionCwd = listSnap?.byId?.[sessionId]?.cwd || sessionSnap?.cwd || '';

      const screenshotIndexById = new Map();
      const pngFiles = [];
      if (settings.attachScreenshots) {
        valid.forEach((ann) => {
          if (ann.crop?.file) {
            pngFiles.push(ann.crop.file);
            screenshotIndexById.set(ann.id, pngFiles.length);
          }
        });
      }

      const promptText = formatAnnotationsPrompt({
        absolutePath,
        sessionCwd,
        annotations: valid,
        screenshotIndexById,
        includeExtractedText: settings.includeExtractedText,
        lang,
      });

      const isOrdinary = sessionSnap?.subagent === null || sessionSnap?.subagent === undefined;
      const conversation = ctx.conversation;

      if (mode === 'compose') {
        const input = binding.ctx ? conversation?.input?.for?.(binding.ctx) : undefined;
        if (!input) return { ok: false, reason: 'sessionUnavailable' };

        let attachedCount = 0;
        if (pngFiles.length > 0 && typeof conversation?.createDrafts === 'function') {
          try {
            const drafts = conversation.createDrafts(sessionId, pngFiles, isOrdinary);
            const draftIds = drafts.map((d) => d.id);
            const accepted = input.addAttachments?.(draftIds);
            if (accepted) {
              attachedCount = draftIds.length;
            } else {
              conversation.releaseDraftAttachments?.(drafts);
            }
          } catch {
            // Gracefully fall back to text-only composer fill.
          }
        }

        const composePrompt = formatAnnotationsPrompt({
          absolutePath,
          sessionCwd,
          annotations: valid,
          screenshotIndexById: attachedCount > 0 ? screenshotIndexById : new Map(),
          includeExtractedText: settings.includeExtractedText,
          lang,
        });
        const currentDraft = input.state?.getSnapshot?.()?.draft ?? '';
        const nextDraft = currentDraft.trim().length > 0
          ? `${currentDraft.trimEnd()}\n\n${composePrompt}`
          : composePrompt;
        input.setDraft(nextDraft);
        input.focus?.();
        return { ok: true, mode: 'compose', count: valid.length, shots: attachedCount };
      }

      // Direct send mode
      if (pngFiles.length > 0
        && typeof conversation?.createDrafts === 'function'
        && typeof conversation?.sendSession === 'function') {
        let drafts = [];
        try {
          drafts = conversation.createDrafts(sessionId, pngFiles, isOrdinary);
          const draftIds = drafts.map((d) => d.id);
          const { readyIds, failedIds } = isOrdinary
            ? await waitForDraftUploads(conversation, draftIds)
            : { readyIds: draftIds, failedIds: [] };
          for (const fid of failedIds) {
            conversation.releaseDraftAttachment?.(fid);
          }

          const outcome = await conversation.sendSession(binding.session, promptText, readyIds, 'queue');
          if (outcome?.kind === 'success') {
            return { ok: true, mode: 'send', count: valid.length, shots: readyIds.length };
          }
          // If host rejected images (e.g., text-only model), fall back cleanly to text-only send
          if (readyIds.length > 0) {
            for (const rid of readyIds) conversation.releaseDraftAttachment?.(rid);
            const textOnly = formatAnnotationsPrompt({
              absolutePath,
              sessionCwd,
              annotations: valid,
              screenshotIndexById: new Map(),
              includeExtractedText: settings.includeExtractedText,
              lang,
            });
            const retry = await conversation.sendSession(binding.session, textOnly, [], 'queue');
            if (retry?.kind === 'success') {
              return { ok: true, mode: 'send', count: valid.length, shots: 0, textFallback: true };
            }
          }
        } catch {
          if (drafts.length > 0) {
            try { conversation.releaseDraftAttachments?.(drafts); } catch {}
          }
        }
      }

      if (typeof conversation?.sendSession === 'function') {
        const textOnly = formatAnnotationsPrompt({
          absolutePath,
          sessionCwd,
          annotations: valid,
          screenshotIndexById: new Map(),
          includeExtractedText: settings.includeExtractedText,
          lang,
        });
        const outcome = await conversation.sendSession(binding.session, textOnly, [], 'queue');
        if (outcome?.kind === 'success') {
          return { ok: true, mode: 'send', count: valid.length, shots: 0 };
        }
      }

      if (typeof binding.session.prompt === 'function') {
        const res = await binding.session.prompt([{ type: 'text', text: promptText }], 'queue');
        if (res?.ok) return { ok: true, mode: 'send', count: valid.length, shots: 0 };
      }

      return { ok: false, reason: 'sessionUnavailable' };
    }

    /* ------------------------------------------------------------------ */
    /* Icons (crisp inline SVGs harmonized with DSH chrome)               */
    /* ------------------------------------------------------------------ */

    function AnnotationBubbleIcon({ size = 15 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 18 18',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: '1.5',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('path', { d: 'M3.2 4.5A2.3 2.3 0 0 1 5.5 2.2h7a2.3 2.3 0 0 1 2.3 2.3v5.4a2.3 2.3 0 0 1-2.3 2.3H9.3l-2.9 2.4v-2.4H5.5a2.3 2.3 0 0 1-2.3-2.3V4.5Z' }),
        h('path', { d: 'M6.2 6.2h5.6M6.2 9h3.6' }),
      );
    }

    function FileBadgeIcon({ ext }) {
      const lower = String(ext || '').toLowerCase();
      let bg = '#475569';
      let label = 'DOC';
      if (lower === 'pdf') { bg = '#e53935'; label = 'PDF'; }
      else if (lower === 'doc' || lower === 'docx') { bg = '#2563eb'; label = 'DOC'; }
      else if (lower === 'ppt' || lower === 'pptx') { bg = '#ea580c'; label = 'PPT'; }
      else if (lower === 'xls' || lower === 'xlsx' || lower === 'csv' || lower === 'tsv') { bg = '#16a34a'; label = 'XLS'; }
      else if (lower) { label = lower.slice(0, 3).toUpperCase(); }
      return h(
        'svg',
        { width: 18, height: 18, viewBox: '0 0 18 18', fill: 'none', 'aria-hidden': 'true', style: { flexShrink: 0 } },
        h('path', { d: 'M3.5 1.8h7.4L14.5 5.4v10.8a1.2 1.2 0 0 1-1.2 1.2H4.7a1.2 1.2 0 0 1-1.2-1.2V1.8Z', fill: bg }),
        h('path', { d: 'M10.9 1.8v3.6h3.6', fill: 'rgba(255,255,255,0.28)' }),
        h('text', {
          x: 9,
          y: 13.4,
          textAnchor: 'middle',
          fill: '#ffffff',
          fontSize: '5.6',
          fontWeight: '700',
          fontFamily: 'system-ui,-apple-system,sans-serif',
        }, label),
      );
    }

    function MarqueeCursorIcon({ size = 16 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 20 20',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: '1.6',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('path', { d: 'M3.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h1.5' }),
        h('path', { d: 'M10 3.5h1.8' }),
        h('path', { d: 'M14.5 3.5H15A1.5 1.5 0 0 1 16.5 5v1.5' }),
        h('path', { d: 'M3.5 10.2v1.6' }),
        h('path', { d: 'M3.5 14.5V15A1.5 1.5 0 0 0 5 16.5h1.5' }),
        h('path', { d: 'M11.2 10.8l5.6 2.1-2.4.9-.9 2.4-2.3-5.4Z', fill: 'none' }),
      );
    }

    function GripDotsIcon() {
      return h(
        'svg',
        { width: 12, height: 16, viewBox: '0 0 12 16', fill: 'currentColor', 'aria-hidden': 'true' },
        h('circle', { cx: 3.5, cy: 3.5, r: 1.15 }),
        h('circle', { cx: 8.5, cy: 3.5, r: 1.15 }),
        h('circle', { cx: 3.5, cy: 8, r: 1.15 }),
        h('circle', { cx: 8.5, cy: 8, r: 1.15 }),
        h('circle', { cx: 3.5, cy: 12.5, r: 1.15 }),
        h('circle', { cx: 8.5, cy: 12.5, r: 1.15 }),
      );
    }

    function CheckIcon({ size = 15 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: '2',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('path', { d: 'M3.5 8.5L6.6 11.5L12.8 4.8' }),
      );
    }

    function TrashIcon({ size = 14 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: '1.5',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('path', { d: 'M2.5 4.2h11' }),
        h('path', { d: 'M6 4.2V2.8h4v1.4' }),
        h('path', { d: 'M4.2 4.2l.6 8.5a1.2 1.2 0 0 0 1.2 1.1h4a1.2 1.2 0 0 0 1.2-1.1l.6-8.5' }),
      );
    }

    function CameraIcon({ size = 14 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: '1.5',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('rect', { x: 2, y: 4.5, width: 12, height: 8.5, rx: 1.8 }),
        h('path', { d: 'M5.5 4.5L6.5 3h3l1 1.5' }),
        h('circle', { cx: 8, cy: 8.8, r: 2 }),
      );
    }

    /* ------------------------------------------------------------------ */
    /* Scoped CSS harmonized with DSH light/dark tokens                   */
    /* ------------------------------------------------------------------ */

    const CSS_TEXT = `
.dsh-oa-header-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 26px;
  min-width: 26px;
  padding: 0 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5f6368);
  cursor: pointer;
  font-family: var(--dsw-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  font-size: 12px;
  transition: background-color 140ms ease, color 140ms ease;
}
.dsh-oa-header-btn:hover {
  background: var(--dsw-alias-bg-hover, rgba(0, 0, 0, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
}
.dsh-oa-header-btn[data-active="true"] {
  background: rgba(0, 122, 255, 0.14);
  color: #007aff;
}
.dsh-oa-header-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 999px;
  background: #007aff;
  color: #ffffff;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
}

/* Floating bottom controls inside [data-textpreview-content] */
.dsh-oa-dock {
  position: absolute;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  z-index: 42;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  max-width: calc(100% - 24px);
  pointer-events: none;
  transition: bottom 160ms cubic-bezier(0.4, 0, 1, 1), opacity 160ms ease-in;
  font-family: var(--dsw-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
}
.dsh-oa-dock[data-zoom-shift="true"],
[data-textpreview-content]:has([data-document-zoom-controls][data-document-zoom-visible]) .dsh-oa-dock:not([data-custom-pos="true"]) {
  bottom: 72px;
  transition: bottom 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease-out;
}
[data-textpreview-content]:has([data-document-zoom-controls] [aria-expanded="true"]) .dsh-oa-dock:not([data-custom-pos="true"]) {
  opacity: 0;
  pointer-events: none;
}
.dsh-oa-dock[data-custom-pos="true"] {
  transition: none;
}

.dsh-oa-pill {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 6px 8px 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #111827;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.12), 0 1px 3px rgba(15, 23, 42, 0.08);
  transition: transform 140ms ease, box-shadow 140ms ease, background-color 140ms ease;
}
.dsh-oa-pill:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16), 0 2px 4px rgba(15, 23, 42, 0.08);
}
.dsh-oa-pill:active {
  transform: translateY(0);
}
.dsh-oa-pill-kbd {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.065);
  color: #525866;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.01em;
}
.dsh-oa-pill-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #007aff;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
}

/* Dark floating bar (Screenshot 2 & 3) */
.dsh-oa-bar {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px 8px 10px;
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  background: rgba(34, 34, 36, 0.96);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  color: #f4f4f6;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.34), 0 2px 6px rgba(0, 0, 0, 0.2);
}
.dsh-oa-grip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 22px;
  color: rgba(255, 255, 255, 0.44);
  cursor: grab;
  user-select: none;
  flex-shrink: 0;
}
.dsh-oa-grip:active {
  cursor: grabbing;
  color: rgba(255, 255, 255, 0.78);
}
.dsh-oa-bar-text {
  color: #f4f4f6;
  padding-right: 2px;
}
.dsh-oa-bar-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.dsh-oa-bar-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.65);
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease;
}
.dsh-oa-bar-icon-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
}
.dsh-oa-bar-icon-btn[data-on="true"] {
  background: rgba(0, 122, 255, 0.25);
  color: #60a5fa;
}
.dsh-oa-bar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: rgba(255, 255, 255, 0.88);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, opacity 140ms ease;
}
.dsh-oa-bar-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}
.dsh-oa-bar-btn:disabled {
  opacity: 0.45;
  cursor: default;
}
.dsh-oa-bar-btn-secondary {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}
.dsh-oa-bar-btn-secondary:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
}
.dsh-oa-bar-btn-primary {
  background: #007aff;
  color: #ffffff;
  font-weight: 600;
}
.dsh-oa-bar-btn-primary:hover:not(:disabled) {
  background: #0066d6;
}

/* Toast notification */
.dsh-oa-toast {
  pointer-events: none;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(20, 22, 27, 0.92);
  color: #f9fafb;
  font-size: 12.5px;
  font-weight: 500;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
  animation: dsh-oa-fade-in 140ms ease;
}
.dsh-oa-toast[data-level="error"] {
  background: rgba(220, 38, 38, 0.94);
}
@keyframes dsh-oa-fade-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Page surface overlay */
.dsh-oa-layer {
  position: absolute;
  inset: 0;
  z-index: 25;
  pointer-events: none;
}
.dsh-oa-layer[data-selecting="true"] {
  pointer-events: auto;
  cursor: crosshair;
  user-select: none;
  -webkit-user-select: none;
}

/* Dashed blue marquee (Screenshot 3 & 4) */
.dsh-oa-box {
  position: absolute;
  box-sizing: border-box;
  border: 2px dashed #007aff;
  background: rgba(0, 122, 255, 0.105);
  border-radius: 2px;
  pointer-events: auto;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.dsh-oa-box[data-active="true"] {
  background: rgba(0, 122, 255, 0.15);
  border-color: #0066e6;
}
.dsh-oa-box-dragging {
  pointer-events: none;
  border: 2px dashed #007aff;
  background: rgba(0, 122, 255, 0.12);
}

/* Blue teardrop comment pin badge at top-right (Screenshot 3 & 4) */
.dsh-oa-pin {
  position: absolute;
  top: -14px;
  right: -14px;
  width: 27px;
  height: 27px;
  border: 2px solid #ffffff;
  border-radius: 50% 50% 50% 4px;
  background: #007aff;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  padding: 0;
  box-shadow: 0 3px 10px rgba(0, 122, 255, 0.42);
  transition: transform 120ms ease, background-color 120ms ease;
  z-index: 3;
}
.dsh-oa-pin:hover {
  transform: scale(1.08);
  background: #0066e6;
}

/* Saved comment preview pill (Screenshot 4: white rounded pill "111") */
.dsh-oa-comment-chip {
  position: absolute;
  top: 16px;
  right: -10px;
  max-width: 210px;
  padding: 5px 11px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.97);
  color: #111827;
  font-family: var(--dsw-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.14), 0 1px 2px rgba(15, 23, 42, 0.06);
  z-index: 4;
  transition: transform 120ms ease, box-shadow 120ms ease;
}
.dsh-oa-comment-chip:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.18);
}

/* Floating comment popover input pill (Screenshot 3) */
.dsh-oa-popover {
  position: absolute;
  z-index: 12;
  width: min(360px, calc(100vw - 64px));
  min-width: 248px;
  pointer-events: auto;
  font-family: var(--dsw-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
}
.dsh-oa-popover[data-v="above"] {
  bottom: calc(100% + 10px);
}
.dsh-oa-popover[data-v="below"] {
  top: calc(100% + 10px);
}
.dsh-oa-popover[data-h="left"] {
  left: 0;
}
.dsh-oa-popover[data-h="right"] {
  right: 0;
}
.dsh-oa-popover[data-h="center"] {
  left: 50%;
  transform: translateX(-50%);
}
.dsh-oa-popover-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px 7px 6px 15px;
  border-radius: 26px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.18), 0 2px 6px rgba(15, 23, 42, 0.08);
}
.dsh-oa-popover-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-oa-popover-input {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: #111827;
  font-family: inherit;
  font-size: 13.5px;
  line-height: 1.45;
  padding: 4px 0;
  resize: none;
  max-height: 110px;
}
.dsh-oa-popover-input::placeholder {
  color: #9ca3af;
}
.dsh-oa-popover-submit {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #a3a8b3;
  color: #ffffff;
  cursor: pointer;
  transition: background-color 140ms ease, transform 120ms ease;
}
.dsh-oa-popover-submit[data-ready="true"] {
  background: #007aff;
}
.dsh-oa-popover-submit[data-ready="true"]:hover {
  background: #0066e6;
  transform: scale(1.04);
}
.dsh-oa-popover-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 2px 4px 2px 0;
  border-top: 1px solid rgba(15, 23, 42, 0.07);
  font-size: 11px;
  color: #6b7280;
}
.dsh-oa-popover-thumb-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
}
.dsh-oa-popover-thumb {
  width: 24px;
  height: 18px;
  object-fit: cover;
  border-radius: 3px;
  border: 1px solid rgba(15, 23, 42, 0.14);
  flex-shrink: 0;
}
.dsh-oa-popover-delete {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
}
.dsh-oa-popover-delete:hover {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

/* Dark theme harmonization */
[data-theme="dark"] .dsh-oa-pill,
.dark .dsh-oa-pill {
  background: rgba(38, 40, 46, 0.95);
  border-color: rgba(255, 255, 255, 0.14);
  color: #f3f4f6;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
}
[data-theme="dark"] .dsh-oa-pill-kbd,
.dark .dsh-oa-pill-kbd {
  background: rgba(255, 255, 255, 0.1);
  color: #cbd5e1;
}
[data-theme="dark"] .dsh-oa-comment-chip,
.dark .dsh-oa-comment-chip {
  background: rgba(38, 40, 46, 0.96);
  border-color: rgba(255, 255, 255, 0.14);
  color: #f3f4f6;
}
[data-theme="dark"] .dsh-oa-popover-card,
.dark .dsh-oa-popover-card {
  background: rgba(34, 36, 42, 0.98);
  border-color: rgba(255, 255, 255, 0.14);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.46);
}
[data-theme="dark"] .dsh-oa-popover-input,
.dark .dsh-oa-popover-input {
  color: #f3f4f6;
}
[data-theme="dark"] .dsh-oa-popover-input::placeholder,
.dark .dsh-oa-popover-input::placeholder {
  color: #7c8594;
}
[data-theme="dark"] .dsh-oa-popover-meta,
.dark .dsh-oa-popover-meta {
  border-top-color: rgba(255, 255, 255, 0.08);
  color: #9ca3af;
}
[data-theme="dark"] .dsh-oa-pin,
.dark .dsh-oa-pin {
  border-color: #1f242c;
}

/* Chat message bubble annotation pill & hover/click popover card */
[data-message-bubble]:has([data-dsh-oa="msg-pill"][data-standalone="true"]) {
  background: transparent !important;
  padding: 0 !important;
  border: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;
}
.dsh-oa-msg-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 14px 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: rgba(255, 255, 255, 0.98);
  color: #111827;
  font-family: var(--dsw-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.3;
  cursor: pointer;
  vertical-align: middle;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
  transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-oa-msg-pill:hover,
.dsh-oa-msg-pill[data-open="true"] {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.22);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.09);
}
.dsh-oa-msg-pill svg {
  color: #6b7280;
  flex-shrink: 0;
}
.dsh-oa-msg-card {
  position: fixed;
  z-index: 9999;
  width: min(440px, calc(100vw - 24px));
  max-height: min(420px, calc(100vh - 32px));
  overflow-y: auto;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, 0.09);
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.15), 0 2px 8px rgba(15, 23, 42, 0.06);
  font-family: var(--dsw-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  color: #111827;
}
.dsh-oa-msg-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
}
.dsh-oa-msg-row + .dsh-oa-msg-row {
  border-top: 1px solid rgba(15, 23, 42, 0.08);
}
.dsh-oa-msg-row-main {
  min-width: 0;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dsh-oa-msg-row-header {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 13px;
  line-height: 1.3;
}
.dsh-oa-msg-file {
  color: #1d6ce0;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-oa-msg-loc {
  color: #6b7280;
  white-space: nowrap;
  flex-shrink: 0;
}
.dsh-oa-msg-quote {
  font-size: 12px;
  line-height: 1.4;
  color: #6b7280;
  border-left: 2px solid #93c5fd;
  padding-left: 8px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.dsh-oa-msg-comment {
  font-size: 14px;
  line-height: 1.45;
  color: #111827;
  white-space: pre-wrap;
  word-break: break-word;
}
.dsh-oa-msg-thumb {
  width: 66px;
  height: 66px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.09);
  object-fit: cover;
  background: #ffffff;
  flex-shrink: 0;
}
[data-theme="dark"] .dsh-oa-msg-pill,
.dark .dsh-oa-msg-pill {
  background: rgba(38, 40, 46, 0.96);
  border-color: rgba(255, 255, 255, 0.14);
  color: #f3f4f6;
}
[data-theme="dark"] .dsh-oa-msg-pill:hover,
[data-theme="dark"] .dsh-oa-msg-pill[data-open="true"],
.dark .dsh-oa-msg-pill:hover,
.dark .dsh-oa-msg-pill[data-open="true"] {
  background: rgba(46, 49, 56, 0.98);
  border-color: rgba(255, 255, 255, 0.24);
}
[data-theme="dark"] .dsh-oa-msg-pill svg,
.dark .dsh-oa-msg-pill svg {
  color: #9ca3af;
}
[data-theme="dark"] .dsh-oa-msg-card,
.dark .dsh-oa-msg-card {
  background: rgba(30, 32, 38, 0.98);
  border-color: rgba(255, 255, 255, 0.12);
  color: #f3f4f6;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);
}
[data-theme="dark"] .dsh-oa-msg-row + .dsh-oa-msg-row,
.dark .dsh-oa-msg-row + .dsh-oa-msg-row {
  border-top-color: rgba(255, 255, 255, 0.09);
}
[data-theme="dark"] .dsh-oa-msg-file,
.dark .dsh-oa-msg-file {
  color: #60a5fa;
}
[data-theme="dark"] .dsh-oa-msg-loc,
[data-theme="dark"] .dsh-oa-msg-quote,
.dark .dsh-oa-msg-loc,
.dark .dsh-oa-msg-quote {
  color: #9ca3af;
}
[data-theme="dark"] .dsh-oa-msg-comment,
.dark .dsh-oa-msg-comment {
  color: #f3f4f6;
}
[data-theme="dark"] .dsh-oa-msg-thumb,
.dark .dsh-oa-msg-thumb {
  border-color: rgba(255, 255, 255, 0.14);
}
`;

    function ensureStyleElement() {
      if (typeof document === 'undefined') return () => {};
      let el = document.getElementById(STYLE_ID);
      if (!el) {
        el = document.createElement('style');
        el.id = STYLE_ID;
        el.textContent = CSS_TEXT;
        document.head.appendChild(el);
      }
      return () => {
        const cur = document.getElementById(STYLE_ID);
        if (cur && cur.parentNode) cur.parentNode.removeChild(cur);
      };
    }

    /* ------------------------------------------------------------------ */
    /* React UI components                                                */
    /* ------------------------------------------------------------------ */

    function AnnotationPopover({
      annotation,
      index,
      total,
      lang,
      onSave,
      onSaveAndSend,
      onDelete,
      onClose,
    }) {
      const [draft, setDraft] = useState(annotation.comment || '');
      const inputRef = useRef(null);
      const placement = useMemo(() => computePopoverPlacement(annotation.rect), [annotation.rect]);
      const tr = useCallback((k, v) => translate(lang, k, v), [lang]);

      useEffect(() => {
        setDraft(annotation.comment || '');
      }, [annotation.id, annotation.comment]);

      useEffect(() => {
        const node = inputRef.current;
        if (!node) return;
        const raf = requestAnimationFrame(() => {
          node.focus();
          const len = node.value.length;
          try { node.setSelectionRange(len, len); } catch {}
        });
        return () => cancelAnimationFrame(raf);
      }, [annotation.id]);

      const canSubmit = draft.trim().length > 0;
      const locLabel = annotation.page != null
        ? tr('popover.page', { page: annotation.page })
        : annotation.sheetName
          ? tr('popover.sheet', { sheet: annotation.sheetName })
          : tr('popover.region', { index });

      const handleKeyDown = (e) => {
        if (e.isComposing || e.nativeEvent?.isComposing) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          onClose(annotation.id, draft);
          return;
        }
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          e.stopPropagation();
          if (canSubmit) onSaveAndSend(annotation.id, draft.trim());
          return;
        }
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          if (canSubmit) onSave(annotation.id, draft.trim());
        }
      };

      const showMeta = Boolean(annotation.crop?.previewUrl || annotation.comment || total > 1);

      return h(
        'div',
        {
          className: 'dsh-oa-popover',
          'data-dsh-oa': 'popover',
          'data-v': placement.vertical,
          'data-h': placement.horizontal,
          onPointerDown: (e) => e.stopPropagation(),
          onClick: (e) => e.stopPropagation(),
        },
        h(
          'div',
          { className: 'dsh-oa-popover-card' },
          h(
            'div',
            { className: 'dsh-oa-popover-row' },
            h('textarea', {
              ref: inputRef,
              className: 'dsh-oa-popover-input',
              rows: 1,
              value: draft,
              placeholder: tr('popover.placeholder'),
              'aria-label': tr('popover.placeholder'),
              onChange: (e) => {
                setDraft(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(110, e.target.scrollHeight)}px`;
              },
              onKeyDown: handleKeyDown,
            }),
            h(
              'button',
              {
                type: 'button',
                className: 'dsh-oa-popover-submit',
                'data-ready': canSubmit ? 'true' : 'false',
                title: canSubmit ? `${tr('popover.save')} · ${tr('popover.saveAndSend')}` : tr('popover.save'),
                'aria-label': tr('popover.save'),
                disabled: !canSubmit,
                onClick: () => {
                  if (canSubmit) onSave(annotation.id, draft.trim());
                },
              },
              h(CheckIcon, { size: 15 }),
            ),
          ),
          showMeta && h(
            'div',
            { className: 'dsh-oa-popover-meta' },
            h(
              'span',
              { className: 'dsh-oa-popover-thumb-wrap' },
              annotation.crop?.previewUrl && h('img', {
                className: 'dsh-oa-popover-thumb',
                src: annotation.crop.previewUrl,
                alt: '',
                title: tr('popover.screenshotReady'),
              }),
              h('span', null, `${locLabel}${total > 1 ? ` · #${index}` : ''}`),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dsh-oa-popover-delete',
                title: tr('popover.delete'),
                'aria-label': tr('popover.delete'),
                onClick: () => onDelete(annotation.id),
              },
              h(TrashIcon, { size: 13 }),
            ),
          ),
        ),
      );
    }

    function SurfaceOverlay({
      surface,
      selecting,
      annotations,
      allAnnotations,
      activeId,
      lang,
      onCreateRegion,
      onSelectPin,
      onSaveComment,
      onSaveAndSend,
      onDeleteAnnotation,
      onClosePopover,
    }) {
      const layerRef = useRef(null);
      const dragRef = useRef(null);
      const [dragRect, setDragRect] = useState(null);

      const handlePointerDown = (e) => {
        if (!selecting || e.button !== 0) return;
        if (e.target.closest('[data-dsh-oa="popover"], [data-dsh-oa="pin"], [data-dsh-oa="chip"]')) {
          return;
        }
        const layer = layerRef.current;
        if (!layer) return;
        e.preventDefault();
        e.stopPropagation();
        const bounds = layer.getBoundingClientRect();
        const startX = e.clientX - bounds.left;
        const startY = e.clientY - bounds.top;
        dragRef.current = {
          pointerId: e.pointerId,
          startX,
          startY,
          width: bounds.width,
          height: bounds.height,
        };
        try { layer.setPointerCapture(e.pointerId); } catch {}
        setDragRect(null);
      };

      const handlePointerMove = (e) => {
        const drag = dragRef.current;
        if (!drag || e.pointerId !== drag.pointerId) return;
        const layer = layerRef.current;
        if (!layer) return;
        const bounds = layer.getBoundingClientRect();
        const curX = e.clientX - bounds.left;
        const curY = e.clientY - bounds.top;
        const rect = normalizeSelectionRect(
          drag.startX, drag.startY, curX, curY, bounds.width, bounds.height, 4,
        );
        setDragRect(rect);
      };

      const finishDrag = (e, cancelled) => {
        const drag = dragRef.current;
        if (!drag || e.pointerId !== drag.pointerId) return;
        dragRef.current = null;
        const layer = layerRef.current;
        try { layer?.releasePointerCapture?.(e.pointerId); } catch {}
        setDragRect(null);
        if (cancelled || !layer) return;
        const bounds = layer.getBoundingClientRect();
        const endX = e.clientX - bounds.left;
        const endY = e.clientY - bounds.top;
        const rect = normalizeSelectionRect(
          drag.startX, drag.startY, endX, endY, bounds.width, bounds.height, MIN_SELECTION_PX,
        );
        if (rect) {
          onCreateRegion(surface, rect);
        }
      };

      const showCountInPin = allAnnotations.length > 1;

      return h(
        'div',
        {
          ref: layerRef,
          className: 'dsh-oa-layer',
          'data-dsh-oa': 'layer',
          'data-selecting': selecting ? 'true' : 'false',
          onPointerDown: handlePointerDown,
          onPointerMove: handlePointerMove,
          onPointerUp: (e) => finishDrag(e, false),
          onPointerCancel: (e) => finishDrag(e, true),
        },
        dragRect && h('div', {
          className: 'dsh-oa-box dsh-oa-box-dragging',
          'data-dsh-oa': 'marquee',
          style: {
            left: `${dragRect.x * 100}%`,
            top: `${dragRect.y * 100}%`,
            width: `${dragRect.w * 100}%`,
            height: `${dragRect.h * 100}%`,
          },
        }),
        annotations.map((ann) => {
          const globalIndex = allAnnotations.findIndex((a) => a.id === ann.id) + 1;
          const isOpen = activeId === ann.id;
          const hasComment = typeof ann.comment === 'string' && ann.comment.trim().length > 0;
          return h(
            'div',
            {
              key: ann.id,
              className: 'dsh-oa-box',
              'data-dsh-oa': 'box',
              'data-active': isOpen ? 'true' : 'false',
              style: {
                left: `${ann.rect.x * 100}%`,
                top: `${ann.rect.y * 100}%`,
                width: `${ann.rect.w * 100}%`,
                height: `${ann.rect.h * 100}%`,
              },
              onClick: (e) => {
                if (selecting) return;
                e.stopPropagation();
                onSelectPin(ann.id);
              },
            },
            h(
              'button',
              {
                type: 'button',
                className: 'dsh-oa-pin',
                'data-dsh-oa': 'pin',
                title: hasComment ? ann.comment : translate(lang, 'popover.placeholder'),
                'aria-label': translate(lang, 'popover.region', { index: globalIndex }),
                onPointerDown: (e) => e.stopPropagation(),
                onClick: (e) => {
                  e.stopPropagation();
                  onSelectPin(isOpen ? null : ann.id);
                },
              },
              showCountInPin ? String(globalIndex) : null,
            ),
            !isOpen && hasComment && h(
              'button',
              {
                type: 'button',
                className: 'dsh-oa-comment-chip',
                'data-dsh-oa': 'chip',
                title: ann.comment,
                onPointerDown: (e) => e.stopPropagation(),
                onClick: (e) => {
                  e.stopPropagation();
                  onSelectPin(ann.id);
                },
              },
              ann.comment.trim(),
            ),
            isOpen && h(AnnotationPopover, {
              annotation: ann,
              index: globalIndex,
              total: allAnnotations.length,
              lang,
              onSave: onSaveComment,
              onSaveAndSend,
              onDelete: onDeleteAnnotation,
              onClose: onClosePopover,
            }),
          );
        }),
      );
    }

    function FloatingControls({
      contentEl,
      selecting,
      savedCount,
      sending,
      zoomShift,
      attachScreenshots,
      toast,
      lang,
      onEnterMode,
      onCancel,
      onFillComposer,
      onSendDirect,
      onToggleScreenshots,
    }) {
      const dockRef = useRef(null);
      const dragRef = useRef(null);
      const [customPos, setCustomPos] = useState(null);
      const tr = useCallback((k, v) => translate(lang, k, v), [lang]);
      const shortcutText = useMemo(() => formatShortcutBadge(), []);

      useEffect(() => {
        if (!selecting) setCustomPos(null);
      }, [selecting]);

      const onGripDown = (e) => {
        if (e.button !== 0 || !contentEl || !dockRef.current) return;
        e.preventDefault();
        e.stopPropagation();
        const hostBounds = contentEl.getBoundingClientRect();
        const dockBounds = dockRef.current.getBoundingClientRect();
        dragRef.current = {
          pointerId: e.pointerId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          originLeft: dockBounds.left - hostBounds.left,
          originTop: dockBounds.top - hostBounds.top,
          dockW: dockBounds.width,
          dockH: dockBounds.height,
          hostW: hostBounds.width,
          hostH: hostBounds.height,
        };
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      };

      const onGripMove = (e) => {
        const d = dragRef.current;
        if (!d || e.pointerId !== d.pointerId) return;
        const dx = e.clientX - d.startClientX;
        const dy = e.clientY - d.startClientY;
        const nextLeft = Math.max(8, Math.min(d.hostW - d.dockW - 8, d.originLeft + dx));
        const nextTop = Math.max(8, Math.min(d.hostH - d.dockH - 8, d.originTop + dy));
        setCustomPos({ left: nextLeft, top: nextTop });
      };

      const onGripUp = (e) => {
        const d = dragRef.current;
        if (!d || e.pointerId !== d.pointerId) return;
        dragRef.current = null;
        try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
      };

      const dockStyle = customPos
        ? { left: `${customPos.left}px`, top: `${customPos.top}px`, bottom: 'auto', transform: 'none' }
        : undefined;

      return h(
        'div',
        {
          ref: dockRef,
          className: 'dsh-oa-dock',
          'data-dsh-oa': 'dock',
          'data-zoom-shift': !customPos && zoomShift ? 'true' : 'false',
          'data-custom-pos': customPos ? 'true' : 'false',
          style: dockStyle,
        },
        toast && h(
          'div',
          {
            className: 'dsh-oa-toast',
            role: 'status',
            'data-level': toast.level || 'info',
          },
          toast.text,
        ),
        !selecting
          ? h(
            'button',
            {
              type: 'button',
              className: 'dsh-oa-pill',
              'data-dsh-oa': 'ask-pill',
              onClick: onEnterMode,
            },
            h(MarqueeCursorIcon, { size: 17 }),
            h('span', null, savedCount > 0 ? tr('pill.askCount', { count: savedCount }) : tr('pill.ask')),
            savedCount > 0 && h('span', { className: 'dsh-oa-pill-count' }, String(savedCount)),
            h('span', { className: 'dsh-oa-pill-kbd' }, shortcutText),
          )
          : h(
            'div',
            {
              className: 'dsh-oa-bar',
              'data-dsh-oa': 'active-bar',
            },
            h(
              'span',
              {
                className: 'dsh-oa-grip',
                onPointerDown: onGripDown,
                onPointerMove: onGripMove,
                onPointerUp: onGripUp,
                onPointerCancel: onGripUp,
              },
              h(GripDotsIcon),
            ),
            h(
              'span',
              { className: 'dsh-oa-bar-text' },
              savedCount > 0 ? tr('bar.selected', { count: savedCount }) : tr('bar.instruction'),
            ),
            h(
              'div',
              { className: 'dsh-oa-bar-actions' },
              savedCount > 0 && h(
                'button',
                {
                  type: 'button',
                  className: 'dsh-oa-bar-icon-btn',
                  'data-on': attachScreenshots ? 'true' : 'false',
                  title: attachScreenshots ? tr('bar.screenshotsOn') : tr('bar.screenshotsOff'),
                  'aria-pressed': attachScreenshots,
                  onClick: onToggleScreenshots,
                },
                h(CameraIcon, { size: 14 }),
              ),
              savedCount > 0 && h(
                'button',
                {
                  type: 'button',
                  className: 'dsh-oa-bar-btn dsh-oa-bar-btn-secondary',
                  disabled: sending,
                  onClick: onFillComposer,
                },
                tr('bar.fill'),
              ),
              savedCount > 0 && h(
                'button',
                {
                  type: 'button',
                  className: 'dsh-oa-bar-btn dsh-oa-bar-btn-primary',
                  disabled: sending,
                  onClick: onSendDirect,
                },
                sending ? tr('bar.sending') : `${tr('bar.send')} (${savedCount})`,
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dsh-oa-bar-btn',
                  disabled: sending,
                  onClick: onCancel,
                },
                tr('bar.cancel'),
              ),
            ),
          ),
      );
    }

    /* ------------------------------------------------------------------ */
    /* Slot contribution mounted inside every document preview header     */
    /* ------------------------------------------------------------------ */

    function createDocumentAnnotateAction(runtime) {
      return function DocumentAnnotateAction(props) {
        const { absolutePath, sessionId } = props;
        const btnRef = useRef(null);
        const controllerIdRef = useRef(`oa-${Math.random().toString(36).slice(2, 10)}`);
        const toastTimerRef = useRef(null);
        const annotationsRef = useRef([]);

        const [settings, setSettings] = useState(() => runtime.getSettings());
        const [lang, setLang] = useState(() => runtime.getLang());
        const [domState, setDomState] = useState({
          previewRoot: null,
          contentEl: null,
          previewState: 'loading',
          previewId: '',
          surfaces: [],
          zoomShift: false,
        });
        const [selecting, setSelecting] = useState(false);
        const [annotations, setAnnotations] = useState([]);
        const [activeId, setActiveId] = useState(null);
        const [sending, setSending] = useState(false);
        const [toast, setToast] = useState(null);

        annotationsRef.current = annotations;

        useEffect(() => runtime.subscribeSettings(setSettings), []);
        useEffect(() => runtime.subscribeLang(setLang), []);

        const showToast = useCallback((text, level = 'info') => {
          clearTimeout(toastTimerRef.current);
          setToast({ text, level });
          toastTimerRef.current = setTimeout(() => setToast(null), 2600);
        }, []);

        useEffect(() => () => {
          clearTimeout(toastTimerRef.current);
          for (const ann of annotationsRef.current) {
            if (ann.crop?.previewUrl) {
              try { URL.revokeObjectURL(ann.crop.previewUrl); } catch {}
            }
          }
        }, []);

        // Reset annotations if the tab switches to a different file path
        const prevPathRef = useRef(absolutePath);
        useEffect(() => {
          if (prevPathRef.current !== absolutePath) {
            prevPathRef.current = absolutePath;
            for (const ann of annotationsRef.current) {
              if (ann.crop?.previewUrl) {
                try { URL.revokeObjectURL(ann.crop.previewUrl); } catch {}
              }
            }
            setAnnotations([]);
            setActiveId(null);
            setSelecting(false);
          }
        }, [absolutePath]);

        // Discover preview root, content container, and live page surfaces
        useEffect(() => {
          const btn = btnRef.current;
          if (!btn) return undefined;
          const previewRoot = btn.closest('[data-textpreview-state]');
          if (!previewRoot) return undefined;

          let raf = 0;
          const scan = () => {
            raf = 0;
            const previewState = previewRoot.getAttribute('data-textpreview-state') || '';
            const previewId = previewRoot.getAttribute('data-document-preview') || '';
            const contentEl = previewRoot.querySelector('[data-textpreview-content]');
            const surfaces = previewState === 'text'
              ? discoverSurfaces(previewRoot, previewId, settings.includeAllPreviews)
              : [];
            const zoomShift = isZoomControlsVisible(previewRoot);
            setDomState((prev) => {
              const sameSurfaces = prev.surfaces.length === surfaces.length
                && prev.surfaces.every((s, idx) => s.id === surfaces[idx].id && s.element === surfaces[idx].element);
              if (
                prev.previewRoot === previewRoot
                && prev.contentEl === contentEl
                && prev.previewState === previewState
                && prev.previewId === previewId
                && prev.zoomShift === zoomShift
                && sameSurfaces
              ) {
                return prev;
              }
              return { previewRoot, contentEl, previewState, previewId, surfaces, zoomShift };
            });
          };

          const schedule = () => {
            if (raf) return;
            raf = requestAnimationFrame(scan);
          };

          scan();
          const observer = new MutationObserver((records) => {
            const relevant = records.some((rec) => {
              const target = rec.target;
              if (target instanceof Element && target.closest('[data-dsh-oa]')) return false;
              return true;
            });
            if (relevant) schedule();
          });
          observer.observe(previewRoot, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: [
              'data-textpreview-state',
              'data-document-preview',
              'data-document-zoom-visible',
              'aria-expanded',
              'hidden',
              'style',
              'class',
            ],
          });
          return () => {
            if (raf) cancelAnimationFrame(raf);
            observer.disconnect();
          };
        }, [settings.includeAllPreviews, absolutePath]);

        const annotatable = settings.enabled
          && domState.previewState === 'text'
          && domState.surfaces.length > 0
          && isAnnotatableDocument(domState.previewId, absolutePath, settings.includeAllPreviews);

        // Register controller for global Ctrl+Shift+X shortcut
        useEffect(() => {
          const id = controllerIdRef.current;
          const entry = {
            id,
            absolutePath,
            isVisible: () => {
              const root = domState.previewRoot;
              if (!root || !root.isConnected || !annotatable) return false;
              const rect = root.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0;
            },
            toggleMode: () => {
              setSelecting((prev) => {
                const next = !prev;
                if (!next) setActiveId(null);
                return next;
              });
            },
            exitMode: () => {
              setSelecting(false);
              setActiveId(null);
            },
            getState: () => ({
              absolutePath,
              sessionId,
              annotatable,
              selecting,
              annotationCount: annotationsRef.current.length,
            }),
          };
          return runtime.registerController(entry);
        }, [absolutePath, sessionId, annotatable, domState.previewRoot, selecting]);

        // Escape key handler when selection mode is active
        useEffect(() => {
          if (!selecting) return undefined;
          const onKeyDown = (e) => {
            if (e.key !== 'Escape') return;
            const active = document.activeElement;
            if (active && active.closest('[data-dsh-oa="popover"]')) return;
            e.preventDefault();
            e.stopPropagation();
            if (activeId !== null) {
              setAnnotations((prev) => prev.filter((a) => a.id !== activeId || (a.comment && a.comment.trim())));
              setActiveId(null);
            } else {
              setSelecting(false);
            }
          };
          window.addEventListener('keydown', onKeyDown, true);
          return () => window.removeEventListener('keydown', onKeyDown, true);
        }, [selecting, activeId]);

        const handleCreateRegion = useCallback((surface, rect) => {
          const id = `ann-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
          const extractedText = extractTextInSelection(surface.element, rect);
          const excelCtx = surface.kind === 'excel' ? readExcelContext(surface.element) : { sheetName: null, cellRef: null };
          const nextIndex = annotationsRef.current.length + 1;
          const draft = {
            id,
            surfaceId: surface.id,
            kind: surface.kind,
            page: surface.page,
            sheetName: excelCtx.sheetName,
            cellRef: excelCtx.cellRef,
            rect,
            extractedText,
            comment: '',
            crop: null,
          };

          setAnnotations((prev) => {
            const cleaned = prev.filter((a) => a.comment && a.comment.trim());
            return [...cleaned, draft];
          });
          setActiveId(id);

          const filename = buildScreenshotFilename(absolutePath, draft, nextIndex);
          void captureSurfaceCrop(surface.element, rect, filename).then((crop) => {
            if (!crop) return;
            setAnnotations((prev) => {
              const exists = prev.some((a) => a.id === id);
              if (!exists) {
                try { URL.revokeObjectURL(crop.previewUrl); } catch {}
                return prev;
              }
              return prev.map((a) => (a.id === id ? { ...a, crop } : a));
            });
          });
        }, [absolutePath]);

        const handleSaveComment = useCallback((id, comment) => {
          setAnnotations((prev) => prev.map((a) => (a.id === id ? { ...a, comment } : a)));
          setActiveId(null);
        }, []);

        const handleDeleteAnnotation = useCallback((id) => {
          setAnnotations((prev) => {
            const target = prev.find((a) => a.id === id);
            if (target?.crop?.previewUrl) {
              try { URL.revokeObjectURL(target.crop.previewUrl); } catch {}
            }
            return prev.filter((a) => a.id !== id);
          });
          setActiveId((cur) => (cur === id ? null : cur));
        }, []);

        const handleClosePopover = useCallback((id, draftText) => {
          setAnnotations((prev) => prev.filter((a) => {
            if (a.id !== id) return true;
            const keep = Boolean((a.comment && a.comment.trim()) || (draftText && draftText.trim() && a.comment));
            if (!keep && a.crop?.previewUrl) {
              try { URL.revokeObjectURL(a.crop.previewUrl); } catch {}
            }
            return keep;
          }));
          setActiveId(null);
        }, []);

        const clearAllAnnotations = useCallback(() => {
          for (const ann of annotationsRef.current) {
            if (ann.crop?.previewUrl) {
              try { URL.revokeObjectURL(ann.crop.previewUrl); } catch {}
            }
          }
          setAnnotations([]);
          setActiveId(null);
        }, []);

        const handleDeliver = useCallback(async (mode, overrideList) => {
          const list = overrideList || annotationsRef.current;
          const valid = list.filter((a) => a.comment && a.comment.trim());
          if (valid.length === 0) {
            showToast(translate(lang, 'toast.emptyRequest'), 'error');
            return;
          }
          setSending(true);
          try {
            const result = await deliverAnnotations({
              ctx: runtime.ctx,
              sessionId,
              absolutePath,
              annotations: valid,
              mode,
              settings: runtime.getSettings(),
              lang,
            });
            if (!result.ok) {
              showToast(
                translate(lang, result.reason === 'empty' ? 'toast.emptyRequest' : 'toast.sessionUnavailable'),
                'error',
              );
              return;
            }
            clearAllAnnotations();
            setSelecting(false);
            if (result.mode === 'compose') {
              showToast(
                result.shots > 0
                  ? translate(lang, 'toast.filledWithShots', { count: result.count, shots: result.shots })
                  : translate(lang, 'toast.filled', { count: result.count }),
              );
            } else if (result.textFallback) {
              showToast(translate(lang, 'toast.sentTextFallback', { count: result.count }));
            } else {
              showToast(translate(lang, 'toast.sent', { count: result.count }));
            }
          } finally {
            setSending(false);
          }
        }, [sessionId, absolutePath, lang, showToast, clearAllAnnotations]);

        const handleSaveAndSend = useCallback((id, comment) => {
          const updated = annotationsRef.current.map((a) => (a.id === id ? { ...a, comment } : a));
          setAnnotations(updated);
          setActiveId(null);
          void handleDeliver('send', updated);
        }, [handleDeliver]);

        const handleCancel = useCallback(() => {
          clearAllAnnotations();
          setSelecting(false);
        }, [clearAllAnnotations]);

        const handleToggleScreenshots = useCallback(() => {
          const cur = runtime.getSettings();
          runtime.updateSettings({ attachScreenshots: !cur.attachScreenshots });
        }, []);

        const savedCount = useMemo(
          () => annotations.filter((a) => a.comment && a.comment.trim()).length,
          [annotations],
        );

        const shortcutText = useMemo(() => formatShortcutBadge(), []);
        const canPortalControls = annotatable && domState.contentEl && (settings.showFloatingPill || selecting || savedCount > 0 || toast);

        return h(
          Fragment,
          null,
          h(
            'button',
            {
              ref: btnRef,
              type: 'button',
              className: 'dsh-oa-header-btn',
              'data-dsh-oa': 'header-btn',
              'data-active': selecting ? 'true' : 'false',
              style: annotatable ? undefined : { display: 'none' },
              title: `${translate(lang, 'toolbar.tooltip')} (${shortcutText})`,
              'aria-label': translate(lang, 'toolbar.tooltip'),
              'aria-pressed': selecting,
              onClick: () => {
                setSelecting((prev) => {
                  const next = !prev;
                  if (!next) setActiveId(null);
                  return next;
                });
              },
            },
            h(MarqueeCursorIcon, { size: 15 }),
            savedCount > 0 && h('span', { className: 'dsh-oa-header-badge' }, String(savedCount)),
          ),
          canPortalControls && ReactDOM.createPortal(
            h(FloatingControls, {
              contentEl: domState.contentEl,
              selecting,
              savedCount,
              sending,
              zoomShift: domState.zoomShift,
              attachScreenshots: settings.attachScreenshots,
              toast,
              lang,
              onEnterMode: () => setSelecting(true),
              onCancel: handleCancel,
              onFillComposer: () => { void handleDeliver('compose'); },
              onSendDirect: () => { void handleDeliver('send'); },
              onToggleScreenshots: handleToggleScreenshots,
            }),
            domState.contentEl,
          ),
          annotatable && domState.surfaces.map((surface) => {
            const surfaceAnnotations = annotations.filter((a) => a.surfaceId === surface.id);
            if (!selecting && surfaceAnnotations.length === 0) return null;
            return ReactDOM.createPortal(
              h(SurfaceOverlay, {
                key: surface.id,
                surface,
                selecting,
                annotations: surfaceAnnotations,
                allAnnotations: annotations,
                activeId,
                lang,
                onCreateRegion: handleCreateRegion,
                onSelectPin: setActiveId,
                onSaveComment: handleSaveComment,
                onSaveAndSend: handleSaveAndSend,
                onDeleteAnnotation: handleDeleteAnnotation,
                onClosePopover: handleClosePopover,
              }),
              surface.element,
            );
          }),
        );
      };
    }

    /* ------------------------------------------------------------------ */
    /* Chat message bubble pill & floating detail card                    */
    /* ------------------------------------------------------------------ */

    function createAnnotationMessageNode(runtime) {
      return function AnnotationMessageNode({ node, interactive }) {
        const items = node?.data?.items || [];
        const standalone = Boolean(node?.data?.standalone);
        const [lang, setLang] = useState(() => runtime.getLang());
        const [hoverOpen, setHoverOpen] = useState(false);
        const [pinned, setPinned] = useState(false);
        const [cardPos, setCardPos] = useState(null);
        const [thumbs, setThumbs] = useState([]);
        const pillRef = useRef(null);
        const cardRef = useRef(null);
        const closeTimerRef = useRef(null);

        useEffect(() => runtime.subscribeLang(setLang), []);

        const isOpen = pinned || hoverOpen;
        const label = items.length === 1
          ? translate(lang, 'msg.annotationOne')
          : translate(lang, 'msg.annotations', { count: items.length });

        const syncThumbsAndPos = useCallback(() => {
          const btn = pillRef.current;
          if (!btn || typeof window === 'undefined') return;
          const b = btn.getBoundingClientRect();
          const cardW = Math.min(440, Math.max(240, window.innerWidth - 24));
          const left = Math.max(12, Math.min(window.innerWidth - cardW - 12, b.right - cardW));
          const spaceAbove = b.top - 12;
          const spaceBelow = window.innerHeight - b.bottom - 12;
          const placeAbove = spaceAbove >= 160 || spaceAbove >= spaceBelow;
          setCardPos(
            placeAbove
              ? { left, bottom: Math.max(12, window.innerHeight - b.top + 8), top: 'auto' }
              : { left, top: Math.max(12, b.bottom + 8), bottom: 'auto' },
          );

          const bubble = btn.closest('[data-message-bubble]');
          const stack = bubble?.parentElement;
          const attachRow = stack?.querySelector('[data-message-attachments]');
          if (attachRow) {
            const urls = [...attachRow.querySelectorAll('img')]
              .map((img) => img.currentSrc || img.src || '')
              .filter(Boolean);
            setThumbs((prev) => (
              prev.length === urls.length && prev.every((u, i) => u === urls[i]) ? prev : urls
            ));
          }
        }, []);

        useEffect(() => () => {
          clearTimeout(closeTimerRef.current);
        }, []);

        useEffect(() => {
          if (!isOpen) return undefined;
          syncThumbsAndPos();
          const onResizeOrScroll = () => syncThumbsAndPos();
          const onDocClick = (e) => {
            if (pillRef.current?.contains(e.target) || cardRef.current?.contains(e.target)) return;
            setPinned(false);
            setHoverOpen(false);
          };
          const onKeyDown = (e) => {
            if (e.key === 'Escape') {
              setPinned(false);
              setHoverOpen(false);
            }
          };
          window.addEventListener('resize', onResizeOrScroll);
          window.addEventListener('scroll', onResizeOrScroll, true);
          document.addEventListener('mousedown', onDocClick, true);
          window.addEventListener('keydown', onKeyDown, true);

          let observer = null;
          const stack = pillRef.current?.closest('[data-message-bubble]')?.parentElement;
          if (stack && typeof MutationObserver === 'function') {
            observer = new MutationObserver(() => syncThumbsAndPos());
            observer.observe(stack, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
          }
          return () => {
            window.removeEventListener('resize', onResizeOrScroll);
            window.removeEventListener('scroll', onResizeOrScroll, true);
            document.removeEventListener('mousedown', onDocClick, true);
            window.removeEventListener('keydown', onKeyDown, true);
            observer?.disconnect();
          };
        }, [isOpen, syncThumbsAndPos]);

        if (!items.length) return null;

        if (!interactive) {
          const first = items[0];
          return h('span', null, `${label} · ${first.baseName}`);
        }

        const cancelClose = () => {
          clearTimeout(closeTimerRef.current);
        };
        const scheduleClose = () => {
          clearTimeout(closeTimerRef.current);
          closeTimerRef.current = setTimeout(() => setHoverOpen(false), 160);
        };

        return h(
          Fragment,
          null,
          h(
            'button',
            {
              ref: pillRef,
              type: 'button',
              className: 'dsh-oa-msg-pill',
              'data-dsh-oa': 'msg-pill',
              'data-standalone': standalone ? 'true' : 'false',
              'data-open': isOpen ? 'true' : 'false',
              'aria-expanded': isOpen,
              onMouseEnter: () => {
                cancelClose();
                syncThumbsAndPos();
                setHoverOpen(true);
              },
              onMouseLeave: scheduleClose,
              onClick: (e) => {
                e.stopPropagation();
                syncThumbsAndPos();
                setPinned((prev) => {
                  const next = !prev;
                  if (!next) setHoverOpen(false);
                  return next;
                });
              },
            },
            h(AnnotationBubbleIcon, { size: 15 }),
            h('span', null, label),
          ),
          isOpen && cardPos && typeof document !== 'undefined' && ReactDOM.createPortal(
            h(
              'div',
              {
                ref: cardRef,
                className: 'dsh-oa-msg-card',
                'data-dsh-oa': 'msg-card',
                style: {
                  left: `${cardPos.left}px`,
                  top: cardPos.top === 'auto' ? 'auto' : `${cardPos.top}px`,
                  bottom: cardPos.bottom === 'auto' ? 'auto' : `${cardPos.bottom}px`,
                },
                onMouseEnter: cancelClose,
                onMouseLeave: scheduleClose,
              },
              items.map((item, idx) => {
                const thumbSrc = thumbs[idx] || '';
                return h(
                  'div',
                  { key: `${idx}-${item.file}-${item.location}`, className: 'dsh-oa-msg-row' },
                  h(
                    'div',
                    { className: 'dsh-oa-msg-row-main' },
                    h(
                      'div',
                      { className: 'dsh-oa-msg-row-header' },
                      h(FileBadgeIcon, { ext: item.ext }),
                      h('span', { className: 'dsh-oa-msg-file', title: item.file }, item.baseName),
                      item.location && h('span', { className: 'dsh-oa-msg-loc' }, `· ${item.location}`),
                    ),
                    item.quote && h('div', { className: 'dsh-oa-msg-quote' }, item.quote),
                    h('div', { className: 'dsh-oa-msg-comment' }, item.comment),
                  ),
                  thumbSrc && h('img', {
                    className: 'dsh-oa-msg-thumb',
                    src: thumbSrc,
                    alt: '',
                  }),
                );
              }),
            ),
            document.body,
          ),
        );
      };
    }

    /* ------------------------------------------------------------------ */
    /* Cordis client plugin entry                                         */
    /* ------------------------------------------------------------------ */

    const inject = ['slots', 'locale', 'sessions', 'conversation'];

    function apply(ctx) {
      const storage = typeof window !== 'undefined' ? window.localStorage : undefined;
      let settings = readSettings(storage);
      const settingsListeners = new Set();
      const langListeners = new Set();
      const controllers = new Map();

      const getLang = (snapshotOverride) => {
        try {
          const fromCtx = snapshotOverride?.active
            ?? ctx.locale?.getSnapshot?.()?.active
            ?? ctx.locale?.getLocale?.()
            ?? ctx.locale?.current?.getSnapshot?.()
            ?? ctx.locale?.locale?.getSnapshot?.()
            ?? ctx.locale?.language
            ?? (typeof document !== 'undefined' ? document.documentElement?.lang : '')
            ?? (typeof navigator !== 'undefined' ? navigator.language : 'en');
          return resolveLang(String(fromCtx || 'en'));
        } catch {
          return 'en';
        }
      };

      const runtime = {
        ctx,
        getSettings: () => ({ ...settings }),
        updateSettings: (patch) => {
          settings = sanitizeSettings({ ...settings, ...(patch || {}) });
          writeSettings(storage, settings);
          for (const fn of settingsListeners) fn({ ...settings });
          return { ...settings };
        },
        resetSettings: () => {
          settings = { ...DEFAULT_SETTINGS };
          writeSettings(storage, settings);
          for (const fn of settingsListeners) fn({ ...settings });
          return { ...settings };
        },
        subscribeSettings: (fn) => {
          settingsListeners.add(fn);
          return () => settingsListeners.delete(fn);
        },
        getLang,
        subscribeLang: (fn) => {
          langListeners.add(fn);
          return () => langListeners.delete(fn);
        },
        registerController: (entry) => {
          controllers.set(entry.id, entry);
          return () => controllers.delete(entry.id);
        },
        getVisibleController: () => {
          const list = [...controllers.values()].reverse();
          return list.find((c) => c.isVisible());
        },
      };

      ctx.effect(() => ensureStyleElement(), `${PLUGIN_ID}: styles`);

      if (typeof ctx.locale?.register === 'function') {
        ctx.effect(() => ctx.locale.register(NS, LOCALES), `${PLUGIN_ID}: locales`);
      }

      ctx.on('locale/change', (snapshot) => {
        const next = getLang(snapshot);
        for (const fn of langListeners) fn(next);
      });

      const ActionComponent = createDocumentAnnotateAction(runtime);
      ctx.slots.inject('sidebar.right.tab.document.actions', () => ctx.slots.register({
        name: 'sidebar.right.tab.document.actions',
        id: PLUGIN_ID,
        order: -10,
        locale: NS,
      }, ActionComponent));

      const AnnotationMessageNode = createAnnotationMessageNode(runtime);
      const installMessageRenderer = (scope) => {
        const uiConv = scope?.uiConversation ?? scope?.get?.('uiConversation');
        if (typeof uiConv?.userText?.register === 'function') {
          try {
            const disposeRule = uiConv.userText.register(OFFICE_ANNOTATE_USER_TEXT_RULE);
            scope.effect(() => disposeRule, `${PLUGIN_ID}: user-text rule`);
          } catch {
            // Non-fatal: plain text still renders cleanly.
          }
        }
        const slots = scope?.slots ?? ctx.slots;
        if (typeof slots?.inject === 'function' && typeof slots?.register === 'function') {
          slots.inject('conversation.user.text.node', () => slots.register({
            name: 'conversation.user.text.node',
            key: 'office-annotate',
            priority: 100,
          }, AnnotationMessageNode));
        }
      };
      if (typeof ctx.inject === 'function') {
        ctx.inject(['uiConversation'], installMessageRenderer);
      } else if (ctx.uiConversation || ctx.get?.('uiConversation')) {
        installMessageRenderer(ctx);
      }

      // Register native shortcut Ctrl+Shift+X / Cmd+Shift+X on supported profiles.
      // Note: DSH's ShortcutRegistry validates all 6 profiles eagerly on register();
      // `KeyX` is reserved on `desktop:linux` and unsupported on `web:linux`, so omit
      // both Linux profiles here and guard with try/catch so a shortcut policy change
      // or binding conflict can never roll back the plugin.
      const shortcuts = ctx.get?.('shortcuts') ?? ctx.shortcuts;
      let nativeShortcutRegistered = false;
      if (typeof shortcuts?.register === 'function') {
        try {
          const disposeShortcut = shortcuts.register({
            id: 'officeAnnotate.toggle',
            label: () => translate(getLang(), 'shortcut.label'),
            aliases: ['ask for changes', 'annotate pdf', 'office annotate', '框选提要求'],
            defaults: {
              'desktop:macos': { code: 'KeyX', modifiers: ['primary', 'shift'] },
              'desktop:windows': { code: 'KeyX', modifiers: ['primary', 'shift'] },
              'web:macos': { code: 'KeyX', modifiers: ['primary', 'shift'] },
              'web:windows': { code: 'KeyX', modifiers: ['primary', 'shift'] },
            },
            regions: ['page', 'editable'],
            modals: [],
            resolve: () => {
              const ctrl = runtime.getVisibleController();
              if (!ctrl) {
                return { status: 'blocked', reason: translate(getLang(), 'shortcut.unavailable') };
              }
              return { status: 'handled', run: () => ctrl.toggleMode() };
            },
          });
          ctx.effect(() => disposeShortcut, `${PLUGIN_ID}: shortcut`);
          nativeShortcutRegistered = true;
        } catch {
          nativeShortcutRegistered = false;
        }
      }

      // Defensive keydown fallback when shortcuts service is unavailable, rejected,
      // or running on Linux (where native shortcut defaults are omitted).
      const isLinux = typeof navigator !== 'undefined' && /linux/i.test(navigator.platform || navigator.userAgent || '');
      if ((!nativeShortcutRegistered || isLinux) && typeof window !== 'undefined') {
        const onKeyDown = (e) => {
          const primary = isMacPlatform() ? e.metaKey : e.ctrlKey;
          if (!primary || !e.shiftKey || e.altKey || e.code !== 'KeyX') return;
          const ctrl = runtime.getVisibleController();
          if (!ctrl) return;
          e.preventDefault();
          e.stopPropagation();
          ctrl.toggleMode();
        };
        window.addEventListener('keydown', onKeyDown, true);
        ctx.effect(() => () => window.removeEventListener('keydown', onKeyDown, true), `${PLUGIN_ID}: keydown`);
      }

      // Runtime debug & automation bridge
      const bridge = {
        getSettings: runtime.getSettings,
        updateSettings: runtime.updateSettings,
        resetSettings: runtime.resetSettings,
        toggleActive: () => {
          const ctrl = runtime.getVisibleController();
          if (!ctrl) return false;
          ctrl.toggleMode();
          return true;
        },
        getState: () => ({
          settings: runtime.getSettings(),
          lang: getLang(),
          controllers: [...controllers.values()].map((c) => c.getState()),
        }),
        _internal: {
          DEFAULT_SETTINGS,
          LOCALES,
          sanitizeSettings,
          resolveLang,
          translate,
          getFileExtension,
          getFileBasename,
          isAnnotatableDocument,
          normalizeSelectionRect,
          rectIntersectionRatio,
          assembleExtractedLines,
          relativizeDocumentPath,
          formatRegionLocation,
          formatAnnotationsPrompt,
          matchOfficeAnnotationsUserText,
          computePopoverPlacement,
          buildScreenshotFilename,
          deliverAnnotations,
        },
      };
      globalThis.__DSH_OFFICE_ANNOTATE__ = bridge;
      ctx.effect(() => () => {
        if (globalThis.__DSH_OFFICE_ANNOTATE__ === bridge) {
          delete globalThis.__DSH_OFFICE_ANNOTATE__;
        }
      }, `${PLUGIN_ID}: bridge`);
    }

    return {
      name: PLUGIN_ID,
      inject,
      apply,
      _internal: {
        DEFAULT_SETTINGS,
        LOCALES,
        sanitizeSettings,
        resolveLang,
        translate,
        getFileExtension,
        getFileBasename,
        isAnnotatableDocument,
        normalizeSelectionRect,
        rectIntersectionRatio,
        assembleExtractedLines,
        relativizeDocumentPath,
        formatRegionLocation,
        formatAnnotationsPrompt,
        matchOfficeAnnotationsUserText,
        computePopoverPlacement,
        buildScreenshotFilename,
        deliverAnnotations,
      },
    };
  },
});
