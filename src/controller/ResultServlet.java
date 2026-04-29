package controller;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import service.EvaluationService;
import java.io.IOException;

/**
 * ResultServlet displays exam results and evaluation
 */
@WebServlet("/result")
public class ResultServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private EvaluationService evaluationService;

    @Override
    public void init() throws ServletException {
        super.init();
        evaluationService = new EvaluationService();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        // TODO: Retrieve evaluation results for the exam
        // TODO: Forward to result.html with results data
    }
}
