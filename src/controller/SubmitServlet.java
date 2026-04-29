package controller;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import service.EvaluationService;
import java.io.IOException;

/**
 * SubmitServlet handles exam submission and answer processing
 */
@WebServlet("/submit")
public class SubmitServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private EvaluationService evaluationService;

    @Override
    public void init() throws ServletException {
        super.init();
        evaluationService = new EvaluationService();
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        // TODO: Collect answers from request
        // TODO: Store answers
        // TODO: Redirect to result servlet
    }
}
