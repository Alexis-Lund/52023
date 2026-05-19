import TareasVisitor from './generated/TareasVisitor.js';

export default class CustomTareasVisitor extends TareasVisitor {
    
    visitPrograma(ctx) {
        let jsCode = "";
        if (ctx.instruccion()) {
            ctx.instruccion().forEach(inst => {
                jsCode += this.visit(inst) + "\n";
            });
        }
        return jsCode;
    }

    visitInstruccion(ctx) {
        return this.visit(ctx.getChild(0));
    }

    visitAsignacion(ctx) {
        let id = ctx.ID().getText();
        let expr = this.visit(ctx.expresion());
        return `let ${id} = ${expr};`; 
    }

    visitCondicional(ctx) {
        let cond = this.visit(ctx.condicion());
        let body = "";
        if (ctx.instruccion()) {
            ctx.instruccion().forEach(inst => {
                body += "    " + this.visit(inst) + "\n";
            });
        }
        return `if (${cond}) {\n${body}}`;
    }

    visitImprimir(ctx) {
        let expr = this.visit(ctx.expresion());
        return `console.log(${expr});`;
    }

    visitCondicion(ctx) {
        let expr1 = this.visit(ctx.expresion(0));
        let operador = ctx.getChild(1).getText();
        let expr2 = this.visit(ctx.expresion(1));
        return `${expr1} ${operador} ${expr2}`;
    }

    visitExpresion(ctx) {
        let expr = this.visit(ctx.termino(0));
        for (let i = 1; i < ctx.termino().length; i++) {
            let operador = ctx.getChild(i * 2 - 1).getText();
            let term = this.visit(ctx.termino(i));
            expr += ` ${operador} ${term}`;
        }
        return expr;
    }
    
    visitTermino(ctx) {
        return ctx.getText();
    }
}