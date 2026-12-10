using SmartHospital.API.Models;

namespace SmartHospital.API.Services
{
    public interface ITokenService
    {
        string CreateToken(User user);
    }
}