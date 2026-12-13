namespace LupiraWeb.Server.Typesetting;

internal sealed class TypesettingFailedException(string message, Exception? inner = null) : Exception(message, inner);
