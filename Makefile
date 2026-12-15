.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara530 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara530 demo

grafico:
	./bin/ara530 grafico > assets/grafico.svg

serve:
	./bin/ara530 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara530 grafico > /tmp/ara530-grafico-check.svg
	diff assets/grafico.svg /tmp/ara530-grafico-check.svg
	./bin/ara530 demo > /dev/null
	./bin/ara530 analisar exemplo/noites-exemplo.json > /dev/null

clean:
	rm -rf node_modules dist
