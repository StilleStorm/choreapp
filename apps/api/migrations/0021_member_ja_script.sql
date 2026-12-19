-- How a Japanese child reads: 'kana', 'furigana' (kanji with readings above) or
-- 'kanji'. Chosen in the app; kept on the account so it follows the child to
-- another phone and so the server can write to the child in kana (a push
-- notification cannot show readings above kanji). NULL: never chosen, standard
-- spelling, as in the app. Only read for children whose language is Japanese.
ALTER TABLE member ADD COLUMN ja_script TEXT;
