import antlr4 from 'antlr4';
import fs from 'fs';
import TareasLexer from './generated/TareasLexer.js';
import TareasParser from './generated/TareasParser.js';
import CustomTareasVisitor from './CustomTareasVisitor.js';

class CustomErrorListener extends antlr4.error.ErrorListener {
    constructor() {
        super();
        this.errores = [];
    }
    syntaxError(recognizer, offendingSymbol, line, column, msg, e) {
        this.errores.push(`Línea ${line}, Posición ${column} -> Causa: ${msg}`);
    }
}

let input;
try {
    input = fs.readFileSync('input.txt', 'utf8');
} catch (err) {
    console.error("No se pudo leer input.txt");
    process.exit(1);
}

let inputStream = antlr4.CharStreams.fromString(input);
let lexer = new TareasLexer(inputStream);
let tokenStream = new antlr4.CommonTokenStream(lexer);
let parser = new TareasParser(tokenStream);

const errorListener = new CustomErrorListener();
lexer.removeErrorListeners();
parser.removeErrorListeners();
lexer.addErrorListener(errorListener);
parser.addErrorListener(errorListener);

let tree = parser.programa();

if (errorListener.errores.length > 0) {
    console.log("\n--- ANÁLISIS LÉXICO Y SINTÁCTICO ---");
    console.log("❌ LA ENTRADA CONTIENE ERRORES:");
    errorListener.errores.forEach(err => console.log("   " + err));
} else {
    console.log("\n--- ANÁLISIS LÉXICO Y SINTÁCTICO ---");
    console.log("Entrada válida. No se encontraron errores.");

    console.log("\n--- Tabla de Lexemas-Tokens ---");
    tokenStream.fill();
    tokenStream.tokens.forEach(t => {
        if (t.type !== antlr4.Token.EOF) {
            let tokenName = TareasLexer.symbolicNames[t.type] || TareasLexer.literalNames[t.type] || "Desconocido";
            console.log(`Lexema: '${t.text}' \t| Token: ${tokenName}`);
        }
    });

    const cadena_tree = tree.toStringTree(parser.ruleNames);
    console.log(`\n--- Árbol de derivación --- \n${cadena_tree}\n`);

    const visitor = new CustomTareasVisitor();
    const codigoJavaScript = visitor.visit(tree);
    
    console.log("--- Código Traducido a JavaScript ---");
    console.log(codigoJavaScript);

    console.log("--- Ejecución del Código ---");
    eval(codigoJavaScript);
}