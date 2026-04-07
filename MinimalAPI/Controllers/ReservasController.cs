using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using MinimalAPI.Data;
using MinimalAPI.Models;

namespace MinimalAPI.Controllers;

[ApiController]
[Route("api/reservas")]
public class ReservasController : ControllerBase
{
    private readonly MongoDbContext _context;

    public ReservasController(MongoDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    public async Task<IActionResult> CreateReserva([FromBody] Reserva reserva)
    {
        // Creador de número de reserva aleatorio simulado
        reserva.NumeroReserva = new Random().Next(10000, 99999).ToString();
        reserva.Estado = "PRÓXIMA"; 

        await _context.Reservas.InsertOneAsync(reserva);
        return Created($"/api/reservas/{reserva.Id}", new { error = false, message = "Reserva creada con éxito.", reserva });
    }
}